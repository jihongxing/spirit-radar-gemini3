#!/bin/bash

# 测试 Radar API
# Test Radar API

echo "🧪 测试 Radar API..."
echo "Testing Radar API..."

# 1. 测试健康检查
echo ""
echo "1️⃣ 健康检查 (Health Check):"
curl -X GET "http://localhost:3000/api/radar/health" \
  -H "Content-Type: application/json"

echo ""
echo ""

# 2. 测试上报位置
echo "2️⃣ 上报位置 (Update Location):"
curl -X POST "http://localhost:3000/api/radar/location" \
  -H "Content-Type: application/json" \
  -d '{
    "lat": 39.9042,
    "lng": 116.4074
  }'

echo ""
echo ""

# 3. 测试查询附近用户
echo "3️⃣ 查询附近用户 (Query Nearby Users):"
curl -X GET "http://localhost:3000/api/radar/nearby?lat=39.9042&lng=116.4074&radius=3&limit=50&minMatchScore=0.3" \
  -H "Content-Type: application/json"

echo ""
echo ""
echo "✅ 测试完成 (Test completed)"
