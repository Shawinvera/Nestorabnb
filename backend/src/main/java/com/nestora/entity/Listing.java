package com.nestora.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "listings")
public class Listing {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    @Column(nullable = false) private String title;
    @Column(length = 3000) private String description;
    private String type;
    private String spaceType;
    private String city;
    private String country;
    private String address;
    private double lat;
    private double lng;
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_images", joinColumns = @JoinColumn(name = "listing_id"))
    @Column(name = "image_url", length = 1000)
    private List<String> images = new ArrayList<>();
    private BigDecimal pricePerNight;
    private BigDecimal cleaningFee;
    private int serviceFeePercent;
    private double rating;
    private int reviewCount;
    private int bedrooms;
    private int beds;
    private int bathrooms;
    private int maxGuests;
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_amenities", joinColumns = @JoinColumn(name = "listing_id"))
    private List<String> amenities = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_services", joinColumns = @JoinColumn(name = "listing_id"))
    @Column(name = "service_name", length = 80)
    private List<String> services = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_house_rules", joinColumns = @JoinColumn(name = "listing_id"))
    private List<String> houseRules = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_categories", joinColumns = @JoinColumn(name = "listing_id"))
    private List<String> category = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_highlights", joinColumns = @JoinColumn(name = "listing_id"))
    private List<String> highlights = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "listing_safety_details", joinColumns = @JoinColumn(name = "listing_id"))
    private List<String> safetyDetails = new ArrayList<>();
    private String checkIn;
    private String checkOut;
    private boolean instantBook;
    private String cancellationPolicy;
    private boolean newListingPromotion;
    private int lastMinuteDiscount;
    private int weeklyDiscount;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "host_id")
    private Host host;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getSpaceType() { return spaceType; }
    public void setSpaceType(String spaceType) { this.spaceType = spaceType; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public double getLat() { return lat; }
    public void setLat(double lat) { this.lat = lat; }
    public double getLng() { return lng; }
    public void setLng(double lng) { this.lng = lng; }
    public List<String> getImages() { return images; }
    public void setImages(List<String> images) { this.images = images; }
    public BigDecimal getPricePerNight() { return pricePerNight; }
    public void setPricePerNight(BigDecimal pricePerNight) { this.pricePerNight = pricePerNight; }
    public BigDecimal getCleaningFee() { return cleaningFee; }
    public void setCleaningFee(BigDecimal cleaningFee) { this.cleaningFee = cleaningFee; }
    public int getServiceFeePercent() { return serviceFeePercent; }
    public void setServiceFeePercent(int serviceFeePercent) { this.serviceFeePercent = serviceFeePercent; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public int getReviewCount() { return reviewCount; }
    public void setReviewCount(int reviewCount) { this.reviewCount = reviewCount; }
    public int getBedrooms() { return bedrooms; }
    public void setBedrooms(int bedrooms) { this.bedrooms = bedrooms; }
    public int getBeds() { return beds; }
    public void setBeds(int beds) { this.beds = beds; }
    public int getBathrooms() { return bathrooms; }
    public void setBathrooms(int bathrooms) { this.bathrooms = bathrooms; }
    public int getMaxGuests() { return maxGuests; }
    public void setMaxGuests(int maxGuests) { this.maxGuests = maxGuests; }
    public List<String> getAmenities() { return amenities; }
    public void setAmenities(List<String> amenities) { this.amenities = amenities; }
    public List<String> getServices() { return services; }
    public void setServices(List<String> services) { this.services = services; }
    public List<String> getHouseRules() { return houseRules; }
    public void setHouseRules(List<String> houseRules) { this.houseRules = houseRules; }
    public List<String> getCategory() { return category; }
    public void setCategory(List<String> category) { this.category = category; }
    public List<String> getHighlights() { return highlights; }
    public void setHighlights(List<String> highlights) { this.highlights = highlights; }
    public List<String> getSafetyDetails() { return safetyDetails; }
    public void setSafetyDetails(List<String> safetyDetails) { this.safetyDetails = safetyDetails; }
    public String getCheckIn() { return checkIn; }
    public void setCheckIn(String checkIn) { this.checkIn = checkIn; }
    public String getCheckOut() { return checkOut; }
    public void setCheckOut(String checkOut) { this.checkOut = checkOut; }
    public boolean isInstantBook() { return instantBook; }
    public void setInstantBook(boolean instantBook) { this.instantBook = instantBook; }
    public String getCancellationPolicy() { return cancellationPolicy; }
    public void setCancellationPolicy(String cancellationPolicy) { this.cancellationPolicy = cancellationPolicy; }
    public boolean isNewListingPromotion() { return newListingPromotion; }
    public void setNewListingPromotion(boolean newListingPromotion) { this.newListingPromotion = newListingPromotion; }
    public int getLastMinuteDiscount() { return lastMinuteDiscount; }
    public void setLastMinuteDiscount(int lastMinuteDiscount) { this.lastMinuteDiscount = lastMinuteDiscount; }
    public int getWeeklyDiscount() { return weeklyDiscount; }
    public void setWeeklyDiscount(int weeklyDiscount) { this.weeklyDiscount = weeklyDiscount; }
    public Host getHost() { return host; }
    public void setHost(Host host) { this.host = host; }
}
