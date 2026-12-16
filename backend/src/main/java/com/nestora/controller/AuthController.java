package com.nestora.controller;

import com.nestora.entity.User;
import com.nestora.repository.UserRepository;
import com.nestora.service.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletResponse;

import java.time.Duration;
import java.time.Year;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final boolean secureCookie;

    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt,
                          @Value("${app.auth.cookie-secure:false}") boolean secureCookie) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
        this.secureCookie = secureCookie;
    }

    public record RegisterRequest(@NotBlank String name, @Email @NotBlank String email, @NotBlank String password) {}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest request) {
        if (users.findByEmail(request.email()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email().toLowerCase());
        user.setPasswordHash(encoder.encode(request.password()));
        user.setAvatar("https://i.pravatar.cc/150?img=36");
        user.setHost(false);
        user.setVerified(false);
        user.setJoinedYear(Year.now().getValue());
        users.save(user);
        return authResponse(user);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest request) {
        User user = users.findByEmail(request.email().toLowerCase())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (!encoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        return authResponse(user);
    }

    @GetMapping("/me")
    public Map<String, Object> currentUser(@CookieValue(value = "nestora_auth", required = false) String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not signed in");
        }
        try {
            Claims claims = jwt.parseToken(token);
            User user = users.findById(claims.getSubject())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User no longer exists"));
            return publicUser(user);
        } catch (JwtException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expired or invalid");
        }
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from("nestora_auth", "")
            .httpOnly(true).secure(secureCookie).sameSite("Lax").path("/")
            .maxAge(Duration.ZERO).build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private Map<String, Object> authResponse(User user) {
        return Map.of("token", jwt.generateToken(user.getId(), user.getEmail()), "user", publicUser(user));
    }

    private Map<String, Object> publicUser(User user) {
        return Map.of(
            "id", user.getId(), "name", user.getName(), "email", user.getEmail(),
            "avatar", user.getAvatar() == null ? "" : user.getAvatar(),
            "phone", user.getPhone() == null ? "" : user.getPhone(),
            "isHost", user.isHost(), "verified", user.isVerified(), "joinedYear", user.getJoinedYear()
        );
    }
}
