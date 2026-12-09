package backend.service;

import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.assertEquals;

class MailServiceBrevoTest {
    @Test
    void formatsBrevoTransactionalRequestWithoutSecrets() {
        var payload = MailService.brevoPayload("sender@example.com", "recipient@example.com",
                "Confirm account", "Open https://example.com/verify-email?token=test");
        assertEquals(Map.of("name", "FerryWala", "email", "sender@example.com"), payload.get("sender"));
        assertEquals(List.of(Map.of("email", "recipient@example.com")), payload.get("to"));
        assertEquals("Confirm account", payload.get("subject"));
        assertEquals("Open https://example.com/verify-email?token=test", payload.get("textContent"));
        assertEquals(4, payload.size());
    }
}
