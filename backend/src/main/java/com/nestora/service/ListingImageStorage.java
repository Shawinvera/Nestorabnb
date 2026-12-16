package com.nestora.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ListingImageStorage {
    private static final Map<String, String> EXTENSIONS = Map.of(
        "image/jpeg", ".jpg",
        "image/png", ".png",
        "image/webp", ".webp"
    );

    private final Path uploadDirectory;

    public ListingImageStorage(@Value("${app.upload-dir:uploads}") String uploadDirectory) {
        this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize();
    }

    public List<String> store(List<MultipartFile> images) {
        try {
            Files.createDirectories(uploadDirectory);
            List<String> stored = new ArrayList<>();
            for (MultipartFile image : images) {
                if (image.isEmpty()) continue;
                if (image.getSize() > 8L * 1024 * 1024) {
                    throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Each photo must be 8 MB or smaller");
                }
                String extension = EXTENSIONS.get(image.getContentType());
                if (extension == null) {
                    throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Upload JPG, PNG, or WebP photos");
                }
                String filename = UUID.randomUUID() + extension;
                Path destination = uploadDirectory.resolve(filename).normalize();
                if (!destination.getParent().equals(uploadDirectory)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid upload path");
                }
                Files.copy(image.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
                stored.add("/uploads/" + filename);
            }
            return stored;
        } catch (IOException exception) {
            throw new IllegalStateException("Could not save listing photos", exception);
        }
    }
}
