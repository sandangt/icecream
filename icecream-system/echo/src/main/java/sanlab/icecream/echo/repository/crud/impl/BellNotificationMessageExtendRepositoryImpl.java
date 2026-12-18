package sanlab.icecream.echo.repository.crud.impl;

import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.transaction.annotation.Transactional;
import sanlab.icecream.echo.model.BellNotificationMessage;
import sanlab.icecream.echo.repository.crud.BellNotificationMessageExtendRepository;
import org.springframework.data.mongodb.core.query.Query;

import java.util.List;

@RequiredArgsConstructor
public class BellNotificationMessageExtendRepositoryImpl implements BellNotificationMessageExtendRepository {

    private final MongoTemplate mongoTemplate;

    @Override
    @Transactional
    public void setMessagesSeenByIds(List<ObjectId> messageIds) {
        Query query = new Query(Criteria.where("_id").in(messageIds));
        Update update = new Update().set("seen", true);
        mongoTemplate.updateMulti(query, update, BellNotificationMessage.class);
    }
}
