package sanlab.icecream.echo.service;

import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sanlab.icecream.echo.model.BellNotificationMessage;
import sanlab.icecream.echo.repository.crud.BellNotificationMessageRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BellNotificationService {

    private final BellNotificationMessageRepository notiRepo;

    public List<BellNotificationMessage> getAllByEmail(String email) {
        return notiRepo.findAllByEmailOrderByCreatedAtDesc(email);
    }

    public List<BellNotificationMessage> getAllNewByEmail(String email) {
        return notiRepo.findAllByUnSeenAndEmailOrderByCreatedAtDesc(email);
    }

    @Transactional
    public void setMessagesSeen(List<ObjectId> messageIds) {
        notiRepo.setMessagesSeenByIds(messageIds);
    }

}
