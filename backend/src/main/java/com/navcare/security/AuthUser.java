package com.navcare.security;

import com.navcare.model.Role;

/** The logged-in user, read from the JWT. userID is the adminID or the staffID, depending on the role. */
public record AuthUser(Integer userID, Role role) {
}
