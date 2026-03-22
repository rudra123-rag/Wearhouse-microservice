import time 
from main import redis , Stock
from redis_om.model.model import NotFoundError

key= "order_completed"
group="warehouse-group"

try:
    redis.xgroup_create(name=key,groupname=group,mkstream=True)
except Exception as e:
    print(str(e))

while True:
    try:
        results=redis.xreadgroup(groupname=group,consumername=key,streams={key:">"})
        print(results)
        if results !=[]:
            for result in results:
              obj=result[1][0][1]
              try:
                stock=Stock.get(obj['product_id'])
                stock.quantity -=int(obj['quantity'])
                stock.save()
                print(stock)
              except NotFoundError:
               redis.xadd(name="refund-order",fields=obj)
              except Exception as e:
               print(f"Error processing order: {str(e)}")
    except Exception as e:
        print(str(e))
    time.sleep(3)      
