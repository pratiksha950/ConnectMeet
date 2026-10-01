// let IS_PROD = true;
// const server = IS_PROD ?
//     "https://nexus-backend-t8ow.onrender.com" :

//     "http://localhost:8000"


// export default server;

let IS_PROD = false;

const server = IS_PROD
    ? "https://nexus-backend-t8ow.onrender.com"
    : "http://localhost:8000";

export default server;