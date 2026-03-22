from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from redis_om import get_redis_connection,HashModel
import requests
from fastapi.background import BackgroundTasks
import time
app=FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

redis=get_redis_connection(host="redis-11291.crce179.ap-south-1-1.ec2.cloud.redislabs.com",port=11291
                          ,password="1r9U9xYYFD54e1KhFB0IGBPpS4Y7DEA6"
                          ,decode_responses=True)


class ProductOrder(HashModel):
    product_id:str
    quantity:int
    class Meta:
       database=redis 

class Order(HashModel):
    product_id:str
    price:float
    fee:float
    total:float
    quantity:int
    status:str
    class Meta:
        database=redis

@app.post("/orders")
def create_order(product_order:ProductOrder,background_tasks:BackgroundTasks):
   req=requests.get(f"http://localhost:8000/stocks/{product_order.product_id}")
   product=req.json()
   fee=product['price']*0.2
   
   order=Order(
       product_id=product_order.product_id,
       price= product['price'],
       fee=fee,
       total=product['price']+fee,
       quantity=product_order.quantity,
       status= "pending"
          )
   order.save()
   
   background_tasks.add_task(order_complete,order)

   return order

@app.get("/orders/{pk}")
def get_order(pk:str):
    return format(pk)

@app.get("/orders")
def get_all():
    return [format(pk) for pk in Order.all_pks()]
    
    

def format(pk:str):
     order=Order.get(pk)
     return {
        'id':order.pk,
        'product_id':order.product_id,
        'price':order.price,
        'fee':order.fee,
        'total':order.total,
        'quantity':order.quantity,
        'status':order.status
     } 

def order_complete(order:Order):
     time.sleep(5)
     order.status= "refunded"
     order.save()
     redis.xadd(name="order_completed",fields=order.dict())