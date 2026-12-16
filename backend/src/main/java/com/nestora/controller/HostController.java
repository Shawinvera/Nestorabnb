package com.nestora.controller;

import com.nestora.entity.Booking;
import com.nestora.entity.Host;
import com.nestora.repository.BookingRepository;
import com.nestora.repository.HostRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/host")
@CrossOrigin(origins = "http://localhost:4200")
public class HostController {
    private final HostRepository hosts;
    private final BookingRepository bookings;

    public HostController(HostRepository hosts, BookingRepository bookings) {
        this.hosts = hosts; this.bookings = bookings;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        List<Booking> upcoming = bookings.findByStatus("upcoming");
        Map<String, Object> response = new HashMap<>();
        response.put("hosts", hosts.findAll());
        response.put("pendingBookings", upcoming);
        response.put("activeHosts", hosts.count());
        return response;
    }
}
