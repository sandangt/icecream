package sanlab.icecream.echo.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sanlab.icecream.echo.model.BellNotificationMessage;
import sanlab.icecream.echo.repository.crud.BellNotificationMessageRepository;
import sanlab.icecream.echo.repository.ws.WSRepository;
import sanlab.icecream.fundamentum.constant.EBellNotificationMessageType;
import sanlab.icecream.fundamentum.dto.PaymentOtpNotiDto;

import java.util.Collections;

@Service
@RequiredArgsConstructor
@Slf4j
public class InternalMailNotificationService {

    private final WSRepository wsRepository;
    private final BellNotificationMessageRepository notiRepository;

    @Transactional
    public void notifyPaymentOtp(PaymentOtpNotiDto payload) {
        sendPaymentOtp(payload);
    }

    private void sendPaymentOtp(PaymentOtpNotiDto payload) {
        if (notiRepository.existsByEmailIdAndEmailMessageId(payload.getEmailId(), payload.getEmailMessageId())) {
            return;
        }
        var savedMessage = notiRepository.save(buildNotiMessage(payload));
        wsRepository.sendFENotificationByEmail(
            payload.getEmail(), Collections.singletonList(savedMessage)
        );
    }

    private static BellNotificationMessage buildNotiMessage(PaymentOtpNotiDto payload) {
        return BellNotificationMessage.builder()
            .email(payload.getEmail())
            .seen(false)
            .title("Payment OTP")
            .content(payload.getOtp())
            .emailId(payload.getEmailId())
            .emailMessageId(payload.getEmailMessageId())
            .type(EBellNotificationMessageType.PAYMENT_OTP.name())
            .build();
    }

}
