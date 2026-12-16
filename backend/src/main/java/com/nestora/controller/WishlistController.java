package com.nestora.controller;

import com.nestora.entity.Listing;
import com.nestora.entity.Wishlist;
import com.nestora.repository.ListingRepository;
import com.nestora.repository.WishlistRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "http://localhost:4200")
public class WishlistController {
    private final WishlistRepository wishlist;
    private final ListingRepository listings;

    public WishlistController(WishlistRepository wishlist, ListingRepository listings) {
        this.wishlist = wishlist; this.listings = listings;
    }

    @GetMapping("/{userId}")
    public List<Listing> get(@PathVariable String userId) {
        return wishlist.findByUserId(userId).stream()
            .map(item -> listings.findById(item.getListingId()).orElse(null))
            .filter(java.util.Objects::nonNull).toList();
    }

    @PutMapping("/{userId}/{listingId}")
    public void add(@PathVariable String userId, @PathVariable String listingId) {
        if (wishlist.findByUserIdAndListingId(userId, listingId).isPresent()) return;
        Wishlist item = new Wishlist();
        item.setUserId(userId); item.setListingId(listingId);
        wishlist.save(item);
    }

    @DeleteMapping("/{userId}/{listingId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable String userId, @PathVariable String listingId) {
        wishlist.findByUserIdAndListingId(userId, listingId).ifPresent(wishlist::delete);
    }
}
