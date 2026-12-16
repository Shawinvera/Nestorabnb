package com.nestora.controller;

import com.nestora.entity.Listing;
import com.nestora.entity.Host;
import com.nestora.entity.User;
import com.nestora.repository.HostRepository;
import com.nestora.repository.ListingRepository;
import com.nestora.repository.UserRepository;
import com.nestora.service.JwtService;
import com.nestora.service.ListingImageStorage;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/listings")
@CrossOrigin(origins = "http://localhost:4200")
public class ListingController {
    private final ListingRepository listings;
    private final HostRepository hosts;
    private final UserRepository users;
    private final JwtService jwt;
    private final ListingImageStorage imageStorage;

    public ListingController(ListingRepository listings, HostRepository hosts, UserRepository users,
                             JwtService jwt, ListingImageStorage imageStorage) {
        this.listings = listings;
        this.hosts = hosts;
        this.users = users;
        this.jwt = jwt;
        this.imageStorage = imageStorage;
    }

    public record ListingCreateRequest(
        @NotBlank String title,
        @NotBlank String description,
        @NotBlank String type,
        @NotBlank String spaceType,
        @NotBlank String city,
        @NotBlank String country,
        @NotBlank String address,
        String buildingName,
        String unit,
        String region,
        String postalCode,
        double lat,
        double lng,
        @Positive BigDecimal pricePerNight,
        BigDecimal cleaningFee,
        Integer serviceFeePercent,
        int bedrooms,
        int bathrooms,
        int beds,
        int maxGuests,
        List<String> amenities,
        List<@NotBlank @Size(max = 80) String> services,
        List<String> houseRules,
        List<String> category,
        List<String> highlights,
        List<String> safetyDetails,
        String checkIn,
        String checkOut,
        boolean instantBook,
        String cancellationPolicy,
        boolean newListingPromotion,
        int lastMinuteDiscount,
        int weeklyDiscount,
        @NotBlank String residentialAddress
    ) {}

    @GetMapping
    public List<Map<String, Object>> all() {
        return listings.findAll().stream().map(this::toFrontend).toList();
    }

    @GetMapping("/{id}")
    public Map<String, Object> byId(@PathVariable String id) {
        Listing listing = listings.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found"));
        return toFrontend(listing);
    }

    @GetMapping("/search")
    public List<Map<String, Object>> search(
        @RequestParam(required = false) String destination,
        @RequestParam(required = false) Integer minPrice,
        @RequestParam(required = false) Integer maxPrice,
        @RequestParam(required = false) Integer bedrooms,
        @RequestParam(required = false) Double minRating,
        @RequestParam(required = false) String propertyType,
        @RequestParam(required = false) String category) {

        String destinationText = destination == null ? "" : destination.trim().toLowerCase();
        Set<String> types = propertyType == null ? Set.of() :
            Arrays.stream(propertyType.split(",")).map(String::trim).filter(s -> !s.isEmpty()).collect(java.util.stream.Collectors.toSet());

        return listings.findAll().stream().filter(l -> {
            if (!destinationText.isEmpty() && !l.getCity().toLowerCase().contains(destinationText)
                && !l.getCountry().toLowerCase().contains(destinationText)
                && !l.getTitle().toLowerCase().contains(destinationText)) return false;
            if (minPrice != null && l.getPricePerNight().intValue() < minPrice) return false;
            if (maxPrice != null && l.getPricePerNight().intValue() > maxPrice) return false;
            if (bedrooms != null && l.getBedrooms() < bedrooms) return false;
            if (minRating != null && l.getRating() < minRating) return false;
            if (!types.isEmpty() && !types.contains(l.getType())) return false;
            if (category != null && !"all".equalsIgnoreCase(category) && !l.getCategory().contains(category)) return false;
            return true;
        }).map(this::toFrontend).toList();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> create(
        @CookieValue(value = "nestora_auth", required = false) String token,
        @Valid @RequestPart("listing") ListingCreateRequest request,
        @RequestPart("images") List<MultipartFile> photos) {
        User user = authenticatedUser(token);
        if (photos.size() < 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload at least five photos");
        }
        if (photos.size() > 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload no more than ten photos");
        }

        Host host = hosts.findByUserId(user.getId()).orElseGet(Host::new);
        host.setUserId(user.getId());
        host.setName(user.getName());
        host.setAvatar(user.getAvatar() == null ? "" : user.getAvatar());
        if (host.getBio() == null) host.setBio("Nestora host");
        if (host.getJoinedYear() == 0) host.setJoinedYear(user.getJoinedYear());
        host = hosts.save(host);

        Listing listing = new Listing();
        listing.setTitle(request.title().trim());
        listing.setDescription(request.description().trim());
        listing.setType(request.type());
        listing.setSpaceType(request.spaceType());
        listing.setCity(request.city().trim());
        listing.setCountry(request.country().trim());
        listing.setAddress(request.address().trim());
        listing.setLat(request.lat());
        listing.setLng(request.lng());
        listing.setImages(imageStorage.store(photos));
        listing.setPricePerNight(request.pricePerNight());
        listing.setCleaningFee(request.cleaningFee() == null ? BigDecimal.ZERO : request.cleaningFee());
        listing.setServiceFeePercent(request.serviceFeePercent() == null ? 14 : request.serviceFeePercent());
        listing.setBedrooms(request.bedrooms());
        listing.setBeds(request.beds());
        listing.setBathrooms(request.bathrooms());
        listing.setMaxGuests(request.maxGuests());
        listing.setAmenities(request.amenities() == null ? List.of() : request.amenities());
        listing.setServices(request.services() == null ? List.of() : request.services());
        listing.setHouseRules(request.houseRules() == null ? List.of() : request.houseRules());
        listing.setCategory(request.category() == null ? List.of() : request.category());
        listing.setHighlights(request.highlights() == null ? List.of() : request.highlights());
        listing.setSafetyDetails(request.safetyDetails() == null ? List.of() : request.safetyDetails());
        listing.setCheckIn(request.checkIn());
        listing.setCheckOut(request.checkOut());
        listing.setInstantBook(request.instantBook());
        listing.setCancellationPolicy(request.cancellationPolicy());
        listing.setNewListingPromotion(request.newListingPromotion());
        listing.setLastMinuteDiscount(request.lastMinuteDiscount());
        listing.setWeeklyDiscount(request.weeklyDiscount());
        listing.setHost(host);
        user.setResidentialAddress(request.residentialAddress().trim());
        user.setHost(true);
        users.save(user);
        return toFrontend(listings.save(listing));
    }

    private User authenticatedUser(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in before publishing a listing");
        }
        try {
            Claims claims = jwt.parseToken(token);
            return users.findById(claims.getSubject())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User no longer exists"));
        } catch (JwtException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in again before publishing");
        }
    }

    private Map<String, Object> toFrontend(Listing l) {
        Map<String, Object> location = Map.of("city", l.getCity(), "country", l.getCountry(),
            "address", l.getCity() + ", " + l.getCountry(), "lat", l.getLat(), "lng", l.getLng());
        Map<String, Object> host = Map.of(
            "id", l.getHost().getId(), "name", l.getHost().getName(),
            "avatar", l.getHost().getAvatar(), "bio", l.getHost().getBio(),
            "joinedYear", l.getHost().getJoinedYear(), "rating", l.getHost().getRating(),
            "reviewCount", l.getHost().getReviewCount(), "responseRate", l.getHost().getResponseRate(),
            "superhost", l.getHost().isSuperhost());
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", l.getId()); dto.put("title", l.getTitle()); dto.put("description", l.getDescription());
        dto.put("type", l.getType()); dto.put("location", location); dto.put("images", l.getImages());
        dto.put("spaceType", l.getSpaceType());
        dto.put("pricePerNight", l.getPricePerNight()); dto.put("cleaningFee", l.getCleaningFee());
        dto.put("serviceFeePercent", l.getServiceFeePercent()); dto.put("rating", l.getRating());
        dto.put("reviewCount", l.getReviewCount()); dto.put("bedrooms", l.getBedrooms());
        dto.put("beds", l.getBeds()); dto.put("bathrooms", l.getBathrooms()); dto.put("maxGuests", l.getMaxGuests());
        dto.put("amenities", l.getAmenities()); dto.put("services", l.getServices());
        dto.put("houseRules", l.getHouseRules());
        dto.put("checkIn", l.getCheckIn()); dto.put("checkOut", l.getCheckOut());
        dto.put("host", host); dto.put("instantBook", l.isInstantBook());
        dto.put("category", l.getCategory()); dto.put("cancellationPolicy", l.getCancellationPolicy());
        dto.put("highlights", l.getHighlights()); dto.put("safetyDetails", l.getSafetyDetails());
        dto.put("newListingPromotion", l.isNewListingPromotion());
        dto.put("lastMinuteDiscount", l.getLastMinuteDiscount()); dto.put("weeklyDiscount", l.getWeeklyDiscount());
        return dto;
    }
}
