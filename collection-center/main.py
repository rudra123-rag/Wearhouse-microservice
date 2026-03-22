from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from redis_om import get_redis_connection,HashModel
app=FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

redis=get_redis_connection(host="redis-11291.crce179.ap-south-1-1.ec2.cloud.redislabs.com",port=11291
                          ,password="1r9U9xYYFD54e1KhFB0IGBPpS4Y7DEA6"
                          ,decode_responses=True)

class Stock(HashModel):
    name:str
    price:float
    quantity:int
    class Meta:
        database=redis
    

@app.post("/stocks")
def create(stock:Stock):
    stock.save()
    return stock

@app.get("/stocks/{pk}")
def get_stocks(pk:str):
    return Stock.get(pk)

@app.get("/allstocks")
def all():
    return [format(pk) for pk in Stock.all_pks()]

def format(pk:str):
    stock=Stock.get(pk)
    return{
        'id':stock.pk,
        'name':stock.name,
        'price':stock.price,
        'quantity':stock.quantity
    }

@app.delete("/stocks/{pk}")
def delete(pk:str):
    Stock.delete(pk)
    return {"message":"Stock deleted successfully"}