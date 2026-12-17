package sanlab.icecream.consul.service;

import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import sanlab.icecream.consul.dto.internalmail.MailWebhookRequestDto;
import sanlab.icecream.consul.repository.queue.InternalMailQueueRepository;
import sanlab.icecream.fundamentum.dto.PaymentOtpNotiDto;

import java.util.Optional;
import java.util.regex.Pattern;

@Service
@Slf4j
public class GenericMailService {

    private static final String PAYMENT_OTP_SUBJECT = "AcquireMock: Your Verification Code";
    private static final Pattern PAYMENT_OTP_MAIL_SNIPPET_PATTERN =
        Pattern.compile("Verification code.*?\\b(\\d{4})\\b", Pattern.DOTALL);
    private final String paymentCareTakerEmail;

    private final InternalMailQueueRepository internalMailQueueRepository;

    public GenericMailService(
        InternalMailQueueRepository internalMailQueueRepository,
        @Value("${app.payment.caretaker-email}") String email) {
        this.paymentCareTakerEmail = email;
        this.internalMailQueueRepository = internalMailQueueRepository;
    }

    public void process(MailWebhookRequestDto payload) {
        String fromAddress = Optional.ofNullable(payload)
            .map(MailWebhookRequestDto::from).map(MailWebhookRequestDto.Address::address)
            .orElse(StringUtils.EMPTY);
        if (paymentCareTakerEmail.equals(fromAddress) && PAYMENT_OTP_SUBJECT.equals(payload.subject())) {
            processPaymentOtp(payload);
        }
    }

    private void processPaymentOtp(MailWebhookRequestDto payload) {
        var matcher = PAYMENT_OTP_MAIL_SNIPPET_PATTERN.matcher(payload.snippet());
        String otp = matcher.find() ? matcher.group(1) : StringUtils.EMPTY;
        internalMailQueueRepository.notifyPaymentOtp(PaymentOtpNotiDto.builder()
            .emailId(payload.id())
            .emailMessageId(payload.messageId())
            .email(payload.to().getFirst().address())
            .otp(otp)
            .build()
        );
    }


}
