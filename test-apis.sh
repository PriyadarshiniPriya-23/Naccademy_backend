#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "=== Testing Module and TestCase Management APIs with Sequelize ==="

# 1. Create Project (assuming this endpoint exists)
echo -e "\n1. Creating a project..."
PROJECT_RESPONSE=$(curl -s -X POST "$BASE_URL/projects" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "E-commerce Platform",
    "description": "Online shopping application"
  }')
echo "$PROJECT_RESPONSE"

# Extract project_code or id from response (adjust based on your API response)
# Assuming response contains project_code like "PRJ001"
PROJECT_CODE=$(echo "$PROJECT_RESPONSE" | grep -o '"project_code":"[^"]*"' | cut -d'"' -f4)
echo "Created Project Code: $PROJECT_CODE"

# 2. Get all projects
echo -e "\n\n2. Getting all projects..."
curl -s -X GET "$BASE_URL/projects"

# 3. Create Module using project_code
echo -e "\n\n3. Creating a module..."
MODULE_RESPONSE=$(curl -s -X POST "$BASE_URL/modules" \
  -H "Content-Type: application/json" \
  -d "{
    \"projectId\": \"$PROJECT_CODE\",
    \"name\": \"User Authentication\",
    \"description\": \"Login and registration module\"
  }")
echo "$MODULE_RESPONSE"

# Extract module ID
MODULE_ID=$(echo "$MODULE_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
echo "Created Module ID: $MODULE_ID"

# 4. Get modules by project
echo -e "\n\n4. Getting modules for project $PROJECT_CODE..."
curl -s -X GET "$BASE_URL/modules?projectId=$PROJECT_CODE"

# 5. Get module by ID
echo -e "\n\n5. Getting module by ID..."
curl -s -X GET "$BASE_URL/modules/$MODULE_ID"

# 6. Create Test Case
echo -e "\n\n6. Creating a test case..."
TESTCASE_RESPONSE=$(curl -s -X POST "$BASE_URL/testcases" \
  -H "Content-Type: application/json" \
  -d "{
    \"moduleId\": \"$MODULE_ID\",
    \"title\": \"Verify User Login\",
    \"preconditions\": \"User account exists in system\",
    \"priority\": \"HIGH\",
    \"status\": \"ACTIVE\",
    \"automationStatus\": \"MANUAL\"
  }")
echo "$TESTCASE_RESPONSE"

# Extract testcase ID
TESTCASE_ID=$(echo "$TESTCASE_RESPONSE" | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
echo "Created TestCase ID: $TESTCASE_ID"

# 7. Get test cases by module
echo -e "\n\n7. Getting test cases for module..."
curl -s -X GET "$BASE_URL/testcases?moduleId=$MODULE_ID"

# 8. Get specific test case
echo -e "\n\n8. Getting test case by ID..."
curl -s -X GET "$BASE_URL/testcases/$TESTCASE_ID"

# 9. Update test case
echo -e "\n\n9. Updating test case..."
curl -s -X PUT "$BASE_URL/testcases/$TESTCASE_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Verify User Login - Updated",
    "priority": "CRITICAL",
    "status": "ACTIVE"
  }'

# 10. Update module
echo -e "\n\n10. Updating module..."
curl -s -X PUT "$BASE_URL/modules/$MODULE_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "User Authentication - Updated",
    "description": "Updated module description"
  }'

# 11. Get dashboard summary
echo -e "\n\n11. Getting dashboard summary..."
curl -s -X GET "$BASE_URL/dashboard/summary"

# 12. Delete test case
echo -e "\n\n12. Deleting test case..."
curl -s -X DELETE "$BASE_URL/testcases/$TESTCASE_ID"

# 13. Delete module
echo -e "\n\n13. Deleting module..."
curl -s -X DELETE "$BASE_URL/modules/$MODULE_ID"

echo -e "\n\n=== Testing Complete ===\n"
