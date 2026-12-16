package com.nestora.repository;
import com.nestora.entity.Host;
import org.springframework.data.jpa.repository.JpaRepository;
public interface HostRepository extends JpaRepository<Host, String> {
    java.util.Optional<Host> findByUserId(String userId);
}
