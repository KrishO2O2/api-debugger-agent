export type ApiLog = {
    id: string;
    timestamp: string;
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    status: number;
    latencyMs: number;
    message: string;
  };
  
  export type ServiceNode = {
    id: string;
    name: string;
    type: 'gateway' | 'service' | 'database';
    status: 'healthy' | 'degraded' | 'down';
    x: number;
    y: number;
  };
  
  export type ServiceEdge = {
    source: string;
    target: string;
  };
  
  export const MOCK_LOGS: ApiLog[] = [
    {
      id: 'log-001',
      timestamp: new Date(Date.now() - 60000 * 20).toISOString(),
      endpoint: '/api/users',
      method: 'GET',
      status: 200,
      latencyMs: 42,
      message: 'User list fetched successfully. Returned 128 records.',
    },
    {
      id: 'log-002',
      timestamp: new Date(Date.now() - 60000 * 19).toISOString(),
      endpoint: '/api/products',
      method: 'GET',
      status: 200,
      latencyMs: 67,
      message: 'Product catalog fetched. Cache hit. 312 items returned.',
    },
    {
      id: 'log-003',
      timestamp: new Date(Date.now() - 60000 * 18).toISOString(),
      endpoint: '/api/users/profile',
      method: 'PUT',
      status: 200,
      latencyMs: 88,
      message: 'User profile updated successfully. userId=usr_7821.',
    },
    {
      id: 'log-004',
      timestamp: new Date(Date.now() - 60000 * 17.5).toISOString(),
      endpoint: '/api/products/search',
      method: 'POST',
      status: 200,
      latencyMs: 110,
      message: 'Search query executed. 45 results returned for query="headphones".',
    },
    {
      id: 'log-005',
      timestamp: new Date(Date.now() - 60000 * 17).toISOString(),
      endpoint: '/api/inventory',
      method: 'GET',
      status: 200,
      latencyMs: 55,
      message: 'Inventory levels fetched from warehouse-us-east-1. All nominal.',
    },
    {
      id: 'log-006',
      timestamp: new Date(Date.now() - 60000 * 16).toISOString(),
      endpoint: '/api/auth/token',
      method: 'POST',
      status: 200,
      latencyMs: 73,
      message: 'JWT issued. Session created. userId=usr_4421. TTL=3600s.',
    },
    {
      id: 'log-007',
      timestamp: new Date(Date.now() - 60000 * 15.5).toISOString(),
      endpoint: '/api/notifications',
      method: 'GET',
      status: 200,
      latencyMs: 34,
      message: 'Notification feed fetched. 3 unread items for userId=usr_7821.',
    },
    {
      id: 'log-008',
      timestamp: new Date(Date.now() - 60000 * 15).toISOString(),
      endpoint: '/api/users',
      method: 'POST',
      status: 200,
      latencyMs: 95,
      message: 'New user registered. userId=usr_9102. Welcome email queued.',
    },
    {
      id: 'log-009',
      timestamp: new Date(Date.now() - 60000 * 14).toISOString(),
      endpoint: '/api/products/recommendations',
      method: 'GET',
      status: 200,
      latencyMs: 143,
      message: 'ML recommendation engine responded. 8 items returned for userId=usr_4421.',
    },
    {
      id: 'log-010',
      timestamp: new Date(Date.now() - 60000 * 13).toISOString(),
      endpoint: '/api/cart',
      method: 'POST',
      status: 200,
      latencyMs: 61,
      message: 'Item added to cart. cartId=crt_0091. Total items: 3.',
    },
    {
      id: 'log-011',
      timestamp: new Date(Date.now() - 60000 * 12).toISOString(),
      endpoint: '/api/inventory',
      method: 'PUT',
      status: 200,
      latencyMs: 78,
      message: 'Stock level updated for productId=prd_5512. New stock: 240 units.',
    },
    {
      id: 'log-012',
      timestamp: new Date(Date.now() - 60000 * 10).toISOString(),
      endpoint: '/api/analytics/events',
      method: 'POST',
      status: 200,
      latencyMs: 29,
      message: 'Telemetry event batched. 52 client events queued for processing.',
    },
    {
      id: 'log-013',
      timestamp: new Date(Date.now() - 60000 * 9).toISOString(),
      endpoint: '/api/payments/methods',
      method: 'GET',
      status: 200,
      latencyMs: 82,
      message: 'Payment methods fetched for userId=usr_9102. 2 cards on file.',
    },
    {
      id: 'log-014',
      timestamp: new Date(Date.now() - 60000 * 8).toISOString(),
      endpoint: '/api/cart',
      method: 'GET',
      status: 200,
      latencyMs: 44,
      message: 'Cart state fetched for cartId=crt_0091. 3 items, subtotal=$147.99.',
    },
    {
      id: 'log-015',
      timestamp: new Date(Date.now() - 60000 * 7).toISOString(),
      endpoint: '/api/shipping/estimate',
      method: 'POST',
      status: 200,
      latencyMs: 190,
      message: 'Shipping rates calculated. 3 options returned. Fastest: 2 days.',
    },
  
    // --- FAILURE CLUSTER: /api/checkout ---
    {
      id: 'log-016',
      timestamp: new Date(Date.now() - 60000 * 5).toISOString(),
      endpoint: '/api/checkout',
      method: 'POST',
      status: 500,
      latencyMs: 4120,
      message: 'FATAL: Database connection timeout. Pool exhausted. Host: pg-primary-01. Error: ETIMEDOUT after 4000ms.',
    },
    {
      id: 'log-017',
      timestamp: new Date(Date.now() - 60000 * 4.5).toISOString(),
      endpoint: '/api/checkout',
      method: 'POST',
      status: 500,
      latencyMs: 4305,
      message: 'FATAL: Database connection timeout. Retry #1 failed. pg-primary-01 not responding. Query: BEGIN TRANSACTION.',
    },
    {
      id: 'log-018',
      timestamp: new Date(Date.now() - 60000 * 4).toISOString(),
      endpoint: '/api/checkout',
      method: 'POST',
      status: 500,
      latencyMs: 4512,
      message: 'FATAL: Max retry attempts (3) exceeded. Cannot acquire DB connection. Connection pool: 0/20 available. cartId=crt_0091.',
    },
    {
      id: 'log-019',
      timestamp: new Date(Date.now() - 60000 * 3).toISOString(),
      endpoint: '/api/checkout',
      method: 'POST',
      status: 500,
      latencyMs: 5001,
      message: 'CRITICAL: Deadlock detected on table `orders`. pg-primary-01. Transaction rolled back. userId=usr_9102.',
    },
    {
      id: 'log-020',
      timestamp: new Date(Date.now() - 60000 * 2).toISOString(),
      endpoint: '/api/checkout',
      method: 'POST',
      status: 500,
      latencyMs: 5210,
      message: 'CRITICAL: Service unavailable. All upstream DB connections dead. Circuit breaker OPEN. Cascading failure risk detected.',
    },
  ];
  
  export const SERVICE_NODES: ServiceNode[] = [
    { id: 'gateway', name: 'API Gateway', type: 'gateway', status: 'healthy', x: 400, y: 60 },
    { id: 'auth', name: 'Auth Service', type: 'service', status: 'healthy', x: 160, y: 200 },
    { id: 'users', name: 'User Service', type: 'service', status: 'healthy', x: 400, y: 200 },
    { id: 'products', name: 'Product Service', type: 'service', status: 'healthy', x: 640, y: 200 },
    { id: 'cart', name: 'Cart Service', type: 'service', status: 'healthy', x: 280, y: 360 },
    { id: 'checkout', name: 'Checkout Service', type: 'service', status: 'healthy', x: 520, y: 360 },
    { id: 'payments', name: 'Payment Service', type: 'service', status: 'healthy', x: 400, y: 480 },
    { id: 'db-primary', name: 'PostgreSQL Primary', type: 'database', status: 'healthy', x: 400, y: 600 },
  ];
  
  export const SERVICE_EDGES: ServiceEdge[] = [
    { source: 'gateway', target: 'auth' },
    { source: 'gateway', target: 'users' },
    { source: 'gateway', target: 'products' },
    { source: 'users', target: 'cart' },
    { source: 'products', target: 'cart' },
    { source: 'cart', target: 'checkout' },
    { source: 'checkout', target: 'payments' },
    { source: 'payments', target: 'db-primary' },
    { source: 'checkout', target: 'db-primary' },
    { source: 'users', target: 'db-primary' },
  ];
  
  export type RootCauseAnalysis = {
    summary: string;
    rootCause: string;
    affectedService: string;
    confidenceScore: number;
    proposedFix: {
      description: string;
      filename: string;
      oldCode: string;
      newCode: string;
      commitMessage: string;
    };
  };
  
  export const MOCK_RCA: RootCauseAnalysis = {
    summary:
      'A cascade of 5xx errors on `/api/checkout` detected over a 3-minute window. Latency spiked from baseline ~80ms to 5210ms. Circuit breaker tripped at T+4:30.',
    rootCause:
      'PostgreSQL connection pool on `pg-primary-01` is exhausted. The `checkout` service is not releasing connections after failed transactions, causing pool starvation and eventual deadlock. The `DB_POOL_SIZE` environment variable is misconfigured (currently 5, needs 20) and the connection release block is missing a `finally` clause.',
    affectedService: 'Checkout Service → PostgreSQL Primary',
    confidenceScore: 97,
    proposedFix: {
      description:
        'Add a `finally` block to guarantee connection release, and update the pool size configuration. This prevents connection starvation under load.',
      filename: 'services/checkout/db/transactionManager.ts',
      oldCode: `async function processCheckout(cartId: string, userId: string) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const order = await insertOrder(client, cartId, userId);
      await deductInventory(client, order);
      await client.query('COMMIT');
      return order;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
      // ❌ client.release() never called on error
      // ❌ Pool size: DB_POOL_SIZE=5 (too low)
    }
  }`,
      newCode: `async function processCheckout(cartId: string, userId: string) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const order = await insertOrder(client, cartId, userId);
      await deductInventory(client, order);
      await client.query('COMMIT');
      return order;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      // ✅ Connection ALWAYS released, even on error
      client.release();
    }
    // ✅ Set DB_POOL_SIZE=20 in environment config
  }`,
      commitMessage:
        'fix(checkout): release db connection in finally block, bump pool size\n\n- Add finally{} clause to guarantee pool.release() on all code paths\n- Resolves connection starvation causing ETIMEDOUT errors\n- Update DB_POOL_SIZE from 5 → 20 in deployment config\n\nFixes #INCIDENT-2024-0523',
    },
  };