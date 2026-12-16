package com.nestora.controller;

import com.nestora.entity.Booking;
import com.nestora.repository.BookingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:4200")
public class BookingController {
    private final BookingRepository bookings;

    public BookingController(BookingRepository bookings) {
        this.bookings = bookings;
    }

    public record BookingRequest(String listingId, String listingTitle, String listingImage, String location,
                                 LocalDate checkIn, LocalDate checkOut, int guests, BigDecimal nightlyRate,
                                 int nights, BigDecimal cleaningFee, BigDecimal serviceFee, BigDecimal taxes,
                                 BigDecimal total, String status, String hostName, String userId) {}

    @GetMapping
    public List<Booking> all(@RequestParam(required = false) String userId,
                             @RequestParam(required = false) String status) {
        if (userId != null) return bookings.findByUserId(userId);
        if (status != null) return bookings.findByStatus(status);
        return bookings.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Booking create(@RequestBody BookingRequest request) {
        Booking booking = new Booking();
        booking.setListingId(request.listingId()); booking.setListingTitle(request.listingTitle());
        booking.setListingImage(request.listingImage()); booking.setLocation(request.location());
        booking.setCheckIn(request.checkIn()); booking.setCheckOut(request.checkOut());
        booking.setGuests(request.guests()); booking.setNightlyRate(request.nightlyRate());
        booking.setNights(request.nights()); booking.setCleaningFee(request.cleaningFee());
        booking.setServiceFee(request.serviceFee()); booking.setTaxes(request.taxes()); booking.setTotal(request.total());
        booking.setStatus(request.status() == null ? "upcoming" : request.status());
        booking.setConfirmationCode("NST-" + java.time.Year.now().getValue() + "-" + (100 + (int)(Math.random() * 900)));
        booking.setHostName(request.hostName()); booking.setUserId(request.userId());
        return bookings.save(booking);
    }

    @PatchMapping("/{id}/cancel")
    public Booking cancel(@PathVariable String id) {
        Booking booking = bookings.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
        booking.setStatus("cancelled");
        return bookings.save(booking);
    }
}
