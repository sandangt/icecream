package sanlab.icecream.echo.repository.crud;

import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import sanlab.icecream.echo.model.BellNotificationMessage;

import java.util.List;
import java.util.UUID;

public interface BellNotificationMessageRepository extends MongoRepository<BellNotificationMessage, ObjectId>, BellNotificationMessageExtendRepository {

    List<BellNotificationMessage> findAllByEmailOrderByCreatedAtDesc(String email);
    List<BellNotificationMessage> findAllByUserIdOrderByCreatedAtDesc(UUID userId);
    @Query("{'seen': false, 'email': ?0}")
    List<BellNotificationMessage> findAllByUnSeenAndEmailOrderByCreatedAtDesc(String email);
    boolean existsByEmailIdAndEmailMessageId(String emailId, String emailMessageId);

}
