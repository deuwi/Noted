// import axios from "axios";
// import RequestUtils from "../utils/RequestUtils";

// const TaskServices = {
//     getTasksByListId: async (id:number) => {
//         try {
//             const res = await axios.get(
//                 `${import.meta.env.VITE_BASE_URL_API}/api/Tasks/byListId/${id}`,
//                 { headers: RequestUtils.getAuthHeader() }
//             );
//             return res.data as TTask[];
//         } catch (error) {
//             console.log(error);
//             return [];
//         }
//     },
//     createTask: async (task:TTask) => {
//         try {
//             const res = await axios.post(
//                 `${import.meta.env.VITE_BASE_URL_API}/api/Tasks`, 
//                 task,
//                 { headers: RequestUtils.getAuthHeader() });
//             return res.data;
//         } catch (error) {
//             console.log(error);
//             return null;
//         }
//     },
//     deleteTask: async (id:number) => {
//         try {
//             const res = await axios.delete(
//                 `${import.meta.env.VITE_BASE_URL_API}/api/Tasks/${id}`,
//                 { headers: RequestUtils.getAuthHeader() }
//             );
//             return res.data;
//         } catch (error) {
//             console.log(error);
//             return null;
//         }
//     },
//     updateTask: async (task:TTask) => {
//         try {
//             const res = await axios.put(
//                 `${import.meta.env.VITE_BASE_URL_API}/api/Tasks/${task.taskId}`, 
//                 task,
//                 { headers: RequestUtils.getAuthHeader() });
//             return res.data;
//         } catch (error) {
//             console.log(error);
//             return null;
//         }
//     }
// }
// export default TaskServices;