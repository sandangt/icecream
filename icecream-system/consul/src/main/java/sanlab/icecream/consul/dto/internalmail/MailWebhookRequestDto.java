package sanlab.icecream.consul.dto.internalmail;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record MailWebhookRequestDto(
    @JsonProperty("ID")
    String id,
    @JsonProperty("MessageID")
    String messageId,
    @JsonProperty("Read")
    boolean read,
    @JsonProperty("From")
    Address from,
    @JsonProperty("To")
    List<Address> to,
    @JsonProperty("Cc")
    List<Address> cc,
    @JsonProperty("Bcc")
    List<Address> bcc,
    @JsonProperty("Subject")
    String subject,
    @JsonProperty("Created")
    String created,
    @JsonProperty("Snippet")
    String snippet,
    @JsonProperty("Size")
    long size,
    @JsonProperty("Attachments")
    int attachments
) {
    public record Address(
        @JsonProperty("Name")
        String name,
        @JsonProperty("Address")
        String address
    ) {}
}
