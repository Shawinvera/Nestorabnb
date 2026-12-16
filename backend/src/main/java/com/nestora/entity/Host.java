package com.nestora.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "hosts")
public class Host {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    @Column(unique = true) private String userId;
    @Column(nullable = false) private String name;
    private String avatar;
    @Column(length = 1000) private String bio;
    private int joinedYear;
    private double rating;
    private int reviewCount;
    private int responseRate;
    private boolean superhost;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public int getJoinedYear() { return joinedYear; }
    public void setJoinedYear(int joinedYear) { this.joinedYear = joinedYear; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public int getReviewCount() { return reviewCount; }
    public void setReviewCount(int reviewCount) { this.reviewCount = reviewCount; }
    public int getResponseRate() { return responseRate; }
    public void setResponseRate(int responseRate) { this.responseRate = responseRate; }
    public boolean isSuperhost() { return superhost; }
    public void setSuperhost(boolean superhost) { this.superhost = superhost; }
}
