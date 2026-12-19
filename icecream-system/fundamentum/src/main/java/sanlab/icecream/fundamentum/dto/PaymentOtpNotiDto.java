package sanlab.icecream.fundamentum.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentOtpNotiDto {

    private String emailId;
    private String emailMessageId;
    private String email;
    private String otp;

}
