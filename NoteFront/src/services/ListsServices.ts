// import axios from "axios";
// import RequestUtils from "../utils/RequestUtils";

// const ListsServices = {
//     getListsByNoteId: async (id:string) => {
//         try {
//             const res = await axios.get(
//                 `${import.meta.env.VITE_BASE_URL_API}/api/Lists/byNoteId/${id}`,
//                 { headers: RequestUtils.getAuthHeader() }
//             );
//             return res.data as TList[];
//         } catch (error) {
//             console.log(error);
//             return [];
//         }
//     },
//     createList: async (list:TList) => {
//         try {
//             const res = await axios.post(
//                 `${import.meta.env.VITE_BASE_URL_API}/api/Lists`, 
//                 list,
//                 { headers: RequestUtils.getAuthHeader() });
//             return res.data;
//         } catch (error) {
//             console.log(error);
//             return null;
//         }
//     },
//     updateList: async (list:TList) => {
//         try {
//             const res = await axios.put(
//                 `${import.meta.env.VITE_BASE_URL_API}/api/Lists/${list.listId}`, 
//                 list,
//                 { headers: RequestUtils.getAuthHeader() });
//             return res.data;
//         } catch (error) {
//             console.log(error);
//             return null;
//         }
//     }
// }

// export default ListsServices;