package sanlab.icecream.echo.consumer;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import sanlab.icecream.echo.service.InternalMailNotificationService;
import sanlab.icecream.fundamentum.dto.PaymentOtpNotiDto;

import java.util.function.Consumer;

@Configuration
@RequiredArgsConstructor
public class GenericMailNotifConsumer {

    private final InternalMailNotificationService internalMailNotificationService;

    @Bean
    public Consumer<Message<PaymentOtpNotiDto>> notifyPaymentOtp() {
        return message -> {
            PaymentOtpNotiDto payload = message.getPayload();
            internalMailNotificationService.notifyPaymentOtp(payload);
        };
    }

}
