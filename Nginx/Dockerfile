FROM nginx:1.21
COPY default.conf /etc/nginx/conf.d/

# SSL certificates should be mounted as volumes or provided at runtime
# For development, use self-signed certificates:
#   openssl req -x509 -newkey rsa:4096 -keyout privkey.pem -out fullchain.pem -days 365 -nodes
# Then copy to container:
#   COPY https/YOUR_DOMAIN/fullchain.pem /etc/nginx/ssl/certificate.crt
#   COPY https/YOUR_DOMAIN/privkey.pem /etc/nginx/ssl/private.key

# Web server authentication - configure at runtime or via volume mount
# COPY .htpasswd /etc/nginx/

