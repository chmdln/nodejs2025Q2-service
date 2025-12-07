# Home Library Service

## Docker Hub 
- The built image is available on Docker Hub at: https://hub.docker.com/repositories/tvli

## Download and installation 

- Clone the repo locally: 
```
git clone git@github.com:chmdln/nodejs2025Q2-service.git
```

- Move the project folder to the appropriate directory for proper volume mounting: 
```
# macOS: Project should be in /Users/username/ directory:
mv nodejs2025Q2-service /Users/your_username/
cd /Users/your_username/nodejs2025Q2-service

# Windows WSL2: Project should be in WSL2 filesystem (/home/username/)
mv nodejs2025Q2-service /home/your_username/
cd /home/your_username/nodejs2025Q2-service
```
- Create .env file (adjust values if needed).
```
cp .env.example .env 
```

## Running application

- To run docker compose in detached mode: 
```
docker-compose up -d
```

After starting, you can open in your browser OpenAPI documentation by typing http://localhost:4000/doc/.
For more information about OpenAPI/Swagger please visit https://swagger.io/.

## Testing

**Make sure the application is running**. Open a new terminal window and enter:
- To run all test suites: 
```
cd cdnodejs2025Q2-service
npm run test
```

- To stop the containers: 
```
docker-compose down
```

Notes:
Node version used: 24.11.0



