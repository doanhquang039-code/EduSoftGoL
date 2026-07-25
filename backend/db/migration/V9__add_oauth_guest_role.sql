-- V9__add_oauth_guest_role.sql
-- Add OAuthGuest role for new OAuth2 signups

INSERT INTO roles (code, name, description) VALUES
('OAuthGuest', 'OAuth2 Guest', 'Tài khoản đăng nhập bằng MXH chưa xác nhận vai trò');

-- No permissions are granted to OAuthGuest by default. They must complete profile to become Student or Teacher.
