package sanlab.icecream.consul.repository.queue;

import sanlab.icecream.fundamentum.dto.PaymentOtpNotiDto;

public interface InternalMailQueueRepository {

    void notifyPaymentOtp(PaymentOtpNotiDto payload);

}
