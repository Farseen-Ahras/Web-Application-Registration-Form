FROM php:8.2-apache

# Copy application files to Apache web root
COPY . /var/www/html/

# Ensure Apache listens on $PORT if provided by cloud platform (e.g., Render)
RUN sed -i 's/80/${PORT:-80}/g' /etc/apache2/sites-available/000-default.conf /etc/apache2/ports.conf 2>/dev/null || true

EXPOSE 80

CMD ["sh", "-c", "sed -i \"s/80/${PORT:-80}/g\" /etc/apache2/sites-available/000-default.conf /etc/apache2/ports.conf && apache2-foreground"]
