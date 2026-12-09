package backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * Prefers the Brevo HTTPS API when configured; SMTP is a local/legacy fallback.
 * Email is asynchronous and runs after the database commit. Never log keys or tokens.
 */
@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final ObjectProvider<JavaMailSender> senderProvider;
    private final String from;
    private final String publicUrl;

    @Value("${app.mail.brevo-api-key:}")
    private String brevoApiKey = "";
    @Value("${app.mail.brevo-sender-email:}")
    private String brevoSenderEmail = "";
    private final RestClient brevo = createBrevoClient();

    private static RestClient createBrevoClient() {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5)).build());
        factory.setReadTimeout(Duration.ofSeconds(10));
        return RestClient.builder().requestFactory(factory)
                .baseUrl("https://api.brevo.com").build();
    }

    private boolean brevoConfigured() {
        return !brevoApiKey.isBlank() && !brevoSenderEmail.isBlank();
    }

    private boolean brevoSelected() {
        return !brevoApiKey.isBlank() || !brevoSenderEmail.isBlank();
    }

    public MailService(ObjectProvider<JavaMailSender> senderProvider,
                       @Value("${app.mail.from}") String from,
                       @Value("${app.public-url}") String publicUrl) {
        this.senderProvider = senderProvider;
        this.from = from;
        this.publicUrl = publicUrl.endsWith("/") ? publicUrl.substring(0, publicUrl.length() - 1) : publicUrl;
    }

    public boolean isEnabled() {
        return brevoSelected() ? brevoConfigured() : senderProvider.getIfAvailable() != null;
    }

    @Async
    public void sendPasswordReset(String toEmail, String name, String rawToken) {
        String safeName = name == null ? "" : name.replaceAll("[\\r\\n\\t]", " ").trim();
        String link = publicUrl + "/reset-password?token=" + rawToken;
        send(toEmail, "Reset your FerryWala password", "Hi " + safeName + ",\n\n"
                + "We received a request to reset your FerryWala password. Open this link to choose a new one:\n"
                + link + "\n\n"
                + "The link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email - "
                + "your password stays the same.\n\n"
                + "Team FerryWala");
    }

    @Async
    public void sendVerification(String toEmail, String name, String rawToken) {
        String safeName = name == null ? "" : name.replaceAll("[\\r\\n\\t]", " ").trim();
        String link = publicUrl + "/verify-email?token=" + rawToken;
        send(toEmail, "Confirm your FerryWala account", "Hi " + safeName + ",\n\n"
                + "Welcome to FerryWala - helping local vendors find where customers are.\n\n"
                + "Please confirm your email address:\n" + link + "\n\n"
                + "This link works for 48 hours. If you didn't create an account, you can ignore this email.\n\n"
                + "Team FerryWala");
    }

    static Map<String, Object> brevoPayload(String sender, String recipient, String subject, String body) {
        return Map.of("sender", Map.of("name", "FerryWala", "email", sender),
                "to", List.of(Map.of("email", recipient)),
                "subject", subject, "textContent", body);
    }

    private void send(String recipient, String subject, String body) {
        if (brevoSelected()) {
            if (!brevoConfigured()) {
                log.warn("Brevo configuration incomplete; email not sent.");
                return;
            }
            try {
                brevo.post().uri("/v3/smtp/email")
                        .header("api-key", brevoApiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON)
                        .body(brevoPayload(brevoSenderEmail, recipient, subject, body))
                        .retrieve().toBodilessEntity();
                log.info("Brevo accepted transactional email ({})", subject);
            } catch (RestClientResponseException e) {
                // Do not log provider response bodies: they can contain sensitive information.
                log.warn("Brevo rejected transactional email ({}): HTTP {}", subject, e.getStatusCode().value());
            } catch (Exception e) {
                log.warn("Brevo transactional email failed ({}): {}", subject, e.getClass().getSimpleName());
            }
            return;
        }
        JavaMailSender sender = senderProvider.getIfAvailable();
        if (sender == null) {
            log.info("Email is not configured; skipped transactional email.");
            return;
        }
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(from);
        msg.setTo(recipient);
        msg.setSubject(subject);
        msg.setText(body);
        try {
            sender.send(msg);
        } catch (Exception e) {
            log.warn("SMTP transactional email failed ({}): {}", subject, e.getClass().getSimpleName());
        }
    }
}
