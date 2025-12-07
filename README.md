# Home Library Service

## Download and installation 

- Clone the repo locally: 
```
git clone git@github.com:chmdln/nodejs2025Q2-service.git
```

- Navigate to project folder: 
```
!! macOS: Project should be in /Users/username/ directory
Windows WSL2: Project should be in WSL2 filesystem (/home/username/)
cd nodejs2025Q2-service
```

- Install dependencies: 
```
npm ci
```

- Create .env file (adjust values if needed).
```
cp .env.example .env 
```

## Running application

- To run the application in development mode: 
```
npm run start:dev 
```
- To run the application in production mode: 
```
npm run start:prod
```

After starting the app on port (4000 as default) you can open
in your browser OpenAPI documentation by typing http://localhost:4000/doc/.
For more information about OpenAPI/Swagger please visit https://swagger.io/.

## Testing

**Make sure the application is running**. Open a new terminal window and enter:
- To run all test suites: 
```
npm run test
```

- To run only one of all test suites
```
npm run test -- <path to suite>
```

Notes:

Node version used: 24.11.0


For detailed instructions, refer to the README.md of the template repo: 
https://github.com/rolling-scopes-school/nodejs-course-template#readme

