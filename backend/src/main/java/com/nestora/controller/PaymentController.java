package com.nestora.controller;

import com.nestora.entity.Payment;
import com.nestora.repository.PaymentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:4200")
public class PaymentController {
    private final PaymentRepository payments;

    public PaymentController(PaymentRepository payments) {
        this.payments = payments;
    }

    public record PaymentRequest(String bookingId, BigDecimal amount, String currency, String method) {}

    @GetMapping
    public List<Payment> all(@RequestParam(required = false) String bookingId) {
        return bookingId == null ? payments.findAll() : payments.findByBookingId(bookingId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Payment create(@RequestBody PaymentRequest request) {
        Payment payment = new Payment();
        payment.setBookingId(request.bookingId());
        payment.setAmount(request.amount());
        payment.setCurrency(request.currency() == null ? "KES" : request.currency());
        payment.setMethod(request.method() == null ? "card" : request.method());
        payment.setStatus("recorded");
        payment.setProviderReference("DEV-" + UUID.randomUUID());
        return payments.save(payment);
    }
}
