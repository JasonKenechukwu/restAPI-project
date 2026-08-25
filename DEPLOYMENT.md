# Azure deployment

## Local verification

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Copy `config/.env.example` to `config/.env` and replace the MongoDB URI with a real value. The existing local `config/.env` is not tracked by Git.
3. Start the API:

   ```powershell
   npm start
   ```

4. Open `http://localhost:5000/`. It should return the API status message.

## MongoDB Atlas

1. Create a cluster at https://www.mongodb.com/atlas.
2. Create a database user.
3. Add the Azure Web App's outbound IP addresses under **Network Access**. For temporary testing, `0.0.0.0/0` works but is less secure.
4. Copy the Atlas connection string. URL-encode special characters in the database username or password.

## Azure App Service

1. In the Azure Portal, create a **Web App** with **Publish: Code**, **Runtime stack: Node.js**, and Linux.
2. In **Configuration > Environment variables**, add:
   - `MONGODB_URI`: the Atlas connection string
   - `NODE_ENV`: `production`

   Azure supplies `PORT` automatically. Do not commit the connection string.

3. In **Deployment Center**, connect the GitHub repository containing this project, or use another supported source.
4. Confirm the deployment uses the repository root, where `package.json` and `server.js` are located. Azure runs the `npm start` script.
5. Browse to `https://<app-name>.azurewebsites.net/` and test the API endpoints.

If startup fails, open **Monitoring > Log stream**. The most common causes are an invalid `MONGODB_URI`, a blocked Atlas network rule, or a deployment configured against the wrong project directory.

## API endpoints

- `GET /` - health/status response
- `GET /users` - list users
- `POST /users` - create a user
- `PUT /users/:id` - update a user
- `DELETE /users/:id` - delete a user
