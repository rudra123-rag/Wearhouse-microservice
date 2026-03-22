import React, { useState } from 'react'

export default function App() {
  const [baseUrl, setBaseUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState(null)
  const [error, setError] = useState(null)
  const [products, setProducts] = useState([])

  async function doRequest(path, options) {
    if (!baseUrl) {
      setError('Base URL is required')
      return
    }
    setError(null)
    setLoading(true)
    setResponse(null)
    try {
      const res = await fetch(baseUrl + path, options)
      const text = await res.text()
      try {
        const json = JSON.parse(text)
        setResponse(JSON.stringify(json, null, 2))
        return json
      } catch {
        setResponse(text)
      }
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  // Fetch all products
  async function fetchProducts() {
    if (!baseUrl) {
      setError('Base URL is required')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await fetch(baseUrl + '/allstocks', {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      })
      console.log('Response status:', res.status)
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      const data = await res.json()
      console.log('Products data:', data)
      
      // Handle different response structures
      if (Array.isArray(data)) {
        setProducts(data)
      } else if (data.products || data.items || data.data) {
        setProducts(data.products || data.items || data.data)
      } else {
        setProducts([])
      }
    } catch (err) {
      console.error('Error fetching products:', err)
      setError('Failed to fetch products: ' + String(err))
    } finally {
      setLoading(false)
    }
  }

  // Delete a product
  async function deleteProduct(productId) {
    if (!baseUrl) {
      setError('Base URL is required')
      return
    }
    setError(null)
    setLoading(true)
    try {
      await fetch(baseUrl + `/stocks/${productId}`, { method: 'DELETE' })
      // Refresh the products list after deletion
      await fetchProducts()
    } catch (err) {
      setError('Failed to delete product: ' + String(err))
    } finally {
      setLoading(false)
    }
  }

  // product form state
  const [prodName, setProdName] = useState('')
  const [prodPrice, setProdPrice] = useState('')
  const [prodQty, setProdQty] = useState('')
  const [delId, setDelId] = useState('')

  // order form state
  const [orderProdId, setOrderProdId] = useState('')
  const [orderQty, setOrderQty] = useState('')

  return (
    <div className="app">
      <h1>Warehouse Frontend</h1>
      <p className="hint">Specify backend base URL, e.g. <code>http://localhost:8000</code></p>
      <input
        placeholder="http://localhost:8000"
        value={baseUrl}
        onChange={(e) => setBaseUrl(e.target.value)}
      />

      {/* Products Table Section */}
      <div className="card">
        <h2>Products</h2>
        <div className="actions">
          <button onClick={fetchProducts} disabled={!baseUrl || loading}>
            {loading ? 'Loading...' : 'Load Products'}
          </button>
          <button onClick={() => console.log('Testing endpoint:', baseUrl + '/allstocks')} disabled={!baseUrl}>
            Test Endpoint
          </button>
        </div>
        {loading && (
          <p>Loading products...</p>
        )}
        {!loading && products.length > 0 && (
          <table className="products-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.price || 'N/A'}</td>
                  <td>{product.quantity}</td>
                  <td>
                    <button 
                      onClick={() => deleteProduct(product.id)}
                      disabled={loading}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && products.length === 0 && baseUrl && (
          <p>No products found. Click "Load Products" to fetch products.</p>
        )}
      </div>

      <div className="card">
        <h2>Add Product</h2>
        <input
          placeholder="Product name"
          value={prodName}
          onChange={(e) => setProdName(e.target.value)}
        />
        <input
          placeholder="Price"
          type="number"
          step="0.01"
          value={prodPrice}
          onChange={(e) => setProdPrice(e.target.value)}
        />
        <input
          placeholder="Quantity"
          type="number"
          value={prodQty}
          onChange={(e) => setProdQty(e.target.value)}
        />
        <div className="actions">
          <button
            disabled={!prodName || !prodPrice || !prodQty || loading}
            onClick={async () => {
              await doRequest('/stocks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                  name: prodName, 
                  price: parseFloat(prodPrice), 
                  quantity: parseInt(prodQty, 10) 
                }),
              })
              // Refresh products list after adding
              await fetchProducts()
              // Clear form
              setProdName('')
              setProdPrice('')
              setProdQty('')
            }}
          >
            Add
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Create Order</h2>
        <input
          placeholder="Product ID"
          value={orderProdId}
          onChange={(e) => setOrderProdId(e.target.value)}
        />
        <input
          placeholder="Quantity"
          type="number"
          value={orderQty}
          onChange={(e) => setOrderQty(e.target.value)}
        />
        <div className="actions">
          <button
            disabled={!orderProdId || !orderQty || loading}
            onClick={() =>
              doRequest('/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: orderProdId, quantity: parseInt(orderQty, 10) }),
              })
            }
          >
            Create
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Delete Product</h2>
        <input
          placeholder="Product ID"
          value={delId}
          onChange={(e) => setDelId(e.target.value)}
        />
        <div className="actions">
          <button
            disabled={!delId || loading}
            onClick={async () => {
              await doRequest(`/stocks/${delId}`, { method: 'DELETE' })
              // Refresh products list after deletion
              await fetchProducts()
              // Clear form
              setDelId('')
            }}
          >
            Delete
          </button>
        </div>
      </div>

      {loading && <div className="status">Loading…</div>}
      {error && <div className="error">{error}</div>}
      {response && (
        <div className="card">
          <h2>Response</h2>
          <pre className="result">{response}</pre>
        </div>
      )}

      <footer>
        <small>Frontend only; backend assumed to expose /allstocks, /stocks, and /orders routes.</small>
      </footer>
    </div>
  )
}
