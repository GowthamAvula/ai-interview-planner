import {Router} from "./app.routes.jsx";
import {RouterProvider} from "react-router";
import { AuthProvider } from "./features/auth/auth.context.jsx";
import { InterviewProvider } from "./features/ai/interview.context.jsx"
function App() {
  return (
    
    <AuthProvider>
      <InterviewProvider>
      <RouterProvider router={Router} />
      </InterviewProvider>
      </AuthProvider>
  
  )
}

export default App
