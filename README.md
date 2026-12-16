# Nestora

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Google OAuth (local development)

The Spring Boot backend reads credentials from environment variables. Keep `application.properties` local and never commit passwords, signing keys, or OAuth client secrets. To set up a fresh checkout, copy the safe template:

```bash
cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties
```

In Git Bash, set the credentials and start the backend in the same terminal:

```bash
export GOOGLE_CLIENT_ID="your-google-client-id"
export GOOGLE_CLIENT_SECRET="your-google-client-secret"
export MYSQL_PASSWORD="your-mysql-password"
export JWT_SECRET="a-long-random-signing-key"
cd backend
mvn spring-boot:run
```

In Google Cloud Console, authorize this redirect URI:

```text
http://localhost:8080/login/oauth2/code/google
```

The Angular login button starts Google sign-in through the backend at `/oauth2/authorization/google`. On success, the backend issues a short-lived HttpOnly cookie and returns the browser to the Angular app. OAuth sign-in stays disabled when either Google credential is unset.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
