package sanlab.icecream.consul.repository.queue.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.cloud.stream.function.StreamBridge;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.support.MessageBuilder;
import sanlab.icecream.consul.repository.queue.InternalMailQueueRepository;
import sanlab.icecream.fundamentum.dto.PaymentOtpNotiDto;

@Configuration
@RequiredArgsConstructor
public class InternalMailQueueRepositoryImpl implements InternalMailQueueRepository {

    private final StreamBridge streamBridge;

    private static final String PAYMENT_OTP_NOTIFICATION_OUT_CHANNEL = "notifyPaymentOtp-out-0";

    @Override
    public void notifyPaymentOtp(PaymentOtpNotiDto payload) {
        var message = MessageBuilder
            .withPayload(payload)
            .build();
        streamBridge.send(PAYMENT_OTP_NOTIFICATION_OUT_CHANNEL, message);
    }

}
