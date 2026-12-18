package sanlab.icecream.echo.repository.crud;

import org.bson.types.ObjectId;

import java.util.List;

public interface BellNotificationMessageExtendRepository {

    void setMessagesSeenByIds(List<ObjectId> messageIds);

}
