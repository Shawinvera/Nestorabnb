package com.nestora.config;

import com.nestora.entity.User;
import com.nestora.repository.UserRepository;
import com.nestora.service.JwtService;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.context.annotation.Conditional;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.core.env.Environment;
import org.springframework.util.StringUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

import java.time.Duration;
import java.time.Year;
import java.util.List;
import java.util.UUID;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
    @Conditional(GoogleOAuthConfiguredCondition.class)
    public ClientRegistrationRepository clientRegistrationRepository(Environment environment) {
        ClientRegistration google = CommonOAuth2Provider.GOOGLE.getBuilder("google")
            .clientId(environment.getProperty("app.google.client-id"))
            .clientSecret(environment.getProperty("app.google.client-secret"))
            .scope("openid", "profile", "email")
            .redirectUri("{baseUrl}/login/oauth2/code/{registrationId}")
            .build();
        return new InMemoryClientRegistrationRepository(google);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
        HttpSecurity http,
        ObjectProvider<ClientRegistrationRepository> registrations,
        AuthenticationSuccessHandler googleSuccessHandler,
        AuthenticationFailureHandler googleFailureHandler) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        if (registrations.getIfAvailable() != null) {
            http.oauth2Login(oauth -> oauth
                .successHandler(googleSuccessHandler)
                .failureHandler(googleFailureHandler));
        }
        return http.build();
    }

    @Bean
    public AuthenticationSuccessHandler googleSuccessHandler(
        UserRepository users,
        PasswordEncoder passwordEncoder,
        JwtService jwt,
        Environment environment) {
        return (request, response, authentication) -> {
            OAuth2User googleUser = (OAuth2User) authentication.getPrincipal();
            String email = googleUser.getAttribute("email");
            if (!StringUtils.hasText(email)) {
                response.sendRedirect(environment.getProperty("app.frontend-url") + "/login?oauthError=missing_email");
                return;
            }

            User user = users.findByEmail(email.toLowerCase()).orElseGet(() -> {
                User created = new User();
                created.setEmail(email.toLowerCase());
                created.setName(StringUtils.hasText(googleUser.getAttribute("name"))
                    ? googleUser.getAttribute("name") : email.substring(0, email.indexOf('@')));
                created.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
                created.setAvatar(googleUser.getAttribute("picture"));
                created.setHost(false);
                created.setVerified(Boolean.TRUE.equals(googleUser.getAttribute("email_verified")));
                created.setJoinedYear(Year.now().getValue());
                return users.save(created);
            });

            String token = jwt.generateToken(user.getId(), user.getEmail());
            boolean secureCookie = environment.getProperty("app.auth.cookie-secure", Boolean.class, false);
            ResponseCookie cookie = ResponseCookie.from("nestora_auth", token)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")
                .path("/")
                .maxAge(Duration.ofDays(1))
                .build();
            response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
            response.sendRedirect(environment.getProperty("app.frontend-url") + "/auth/callback");
        };
    }

    @Bean
    public AuthenticationFailureHandler googleFailureHandler(Environment environment) {
        return (request, response, exception) ->
            response.sendRedirect(environment.getProperty("app.frontend-url") + "/login?oauthError=google_sign_in_failed");
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:4200"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    public static class GoogleOAuthConfiguredCondition implements Condition {
        @Override
        public boolean matches(ConditionContext context, org.springframework.core.type.AnnotatedTypeMetadata metadata) {
            return StringUtils.hasText(context.getEnvironment().getProperty("app.google.client-id"))
                && StringUtils.hasText(context.getEnvironment().getProperty("app.google.client-secret"));
        }
    }
}
