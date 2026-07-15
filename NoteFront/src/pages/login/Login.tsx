import "./login.css";
// import AuthServices from '../../services/AuthServices';
import UserAuthServices from "../../services/FirebaseAuth";
const Login = (): JSX.Element => {
  return (
    <main className="mainLogin">
      <button
        onClick={() => {
          
          UserAuthServices.signInWithGooglePopup("/")
        }}
      >
        Connexion
      </button>
    </main>
  );
};
export default Login;
