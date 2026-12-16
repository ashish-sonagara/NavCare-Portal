package com.navcare.security;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.navcare.model.Role;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

/** Creates the token at login and reads it back on every request. */
@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationMillis;

    public JwtService(
        @Value("${navcare.jwt.secret}") String secret,
        @Value("${navcare.jwt.expiration-minutes}") long expirationMinutes
    ) {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.expirationMillis = expirationMinutes * 60_000;
    }

    public String createToken(Integer userID, Role role) {
        Date now = new Date();
        return Jwts.builder()
            .subject(String.valueOf(userID))
            .claim("role", role.name())
            .issuedAt(now)
            .expiration(new Date(now.getTime() + expirationMillis))
            .signWith(key)
            .compact();
    }

    /** Throws JwtException if the token was changed, has expired or is not a token at all. */
    public AuthUser readToken(String token) {
        Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
        return new AuthUser(Integer.valueOf(claims.getSubject()), Role.valueOf(claims.get("role", String.class)));
    }
}
