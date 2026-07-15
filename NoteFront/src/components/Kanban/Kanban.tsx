// import ButtonTextAnimate from "../buttonTextAnimate/ButtonTextAnimate";
// import "./kankan.css";
// import morePng from "../../assets/white/more.png";
// import { useEffect, useState } from "react";
// import ListsServices from "../../services/ListsServices";
// import TasksServices from "../../services/TasksServices";
// import TaskServices from "../../services/TasksServices";
// import Task from "../tasks/Tasks";
// import { useSelector } from "react-redux";
// import { RootState } from "../../store/store";

// const Kanban = () => {
//   const noteSelected = useSelector(
//     (state: RootState) => state.noteSelectedReducer
//   );
//   const [lists, setLists] = useState<TList[]>([]);
//   const [hoverListId, setHoverListId] = useState<number | null>(null);

//   const [editingListId, setEditingListId] = useState<number | null>(null);
//   const [valueEditingTitle, setValueEditingTitle] = useState<string>("");
//   const [tasks, setTasks] = useState<{ [key: number]: TTask[] | undefined }>(
//     {}
//   );

//   useEffect(() => {
//     ListsServices.getListsByNoteId(noteSelected!.noteId!).then((e: TList[]) => {
//       setLists(e);
//     });
//   }, [noteSelected]);

//   const taskHandle = {
//     handleGetTasks: (listId: number) => {
//       TaskServices.getTasksByListId(listId).then((e: TTask[]) => {
//         const sortedTasks = e.sort((a: TTask, b: TTask) => {
//           return (b.priority ?? 0) - (a.priority ?? 0);
//         });

//         setTasks((prevTasks) => ({ ...prevTasks, [listId]: sortedTasks }));
//       });
//     },
//     handleAddTask: (listId: number) => {
//       const task: TTask = {
//         priority: undefined,
//         title: "Nouvelle tâche",
//         content: "",
//         listId: listId ?? 0,
//       };

//       if (listId) {
//         TasksServices.createTask(task).then((t: any) => {
//           let updateList = lists.find((e: TList) => e.listId === listId);
//           if (updateList) {
//             if (!updateList.tasks) {
//               updateList.tasks = [];
//             }
//             updateList.tasks = [...updateList.tasks, t];
//             setLists((prev: TList[]) => [
//               ...prev.map((e: TList) => {
//                 if (e.listId === updateList!.listId) {
//                   return updateList!;
//                 }
//                 return e;
//               }),
//             ]);

//             ListsServices.updateList(updateList);
//           }
//         });
//       }
//     },
//     handleUpdateTask: (task: TTask) => {
//       TasksServices.updateTask(task).then(() => {
//         setLists((prev: TList[]) => [
//           ...prev.map((e: TList) => {
//             if (e.listId === task.listId) {
//               e.tasks = e.tasks?.map((t: TTask) => {
//                 if (t.taskId === task.taskId) {
//                   return task;
//                 }
//                 return t;
//               });
//             }
//             return e;
//           }),
//         ]);
//       });
//     },
//     handleDeleteTask: (id: number) => {
//       if (id) {
//         TaskServices.deleteTask(id).then(() => {
//           setLists((prev: TList[]) => {
//             return prev.filter((e: TList) => e.listId !== id);
//           });
//         });
//       }
//     },
//   };

//   const listHandle = {
//     handleAddList: () => {
//       if (noteSelected) {
//         const lists: TList = {
//           order: undefined,
//           noteId: noteSelected.noteId ?? "0",
//           title: "Nouvelle liste",
//         };
//         ListsServices.createList(lists).then((e) => {
//           setLists((prev: TList[]) => [...prev, e]);
//         });
//       }
//     },
//     handleUpdateListTitle: () => {
//       if (valueEditingTitle === "") return;

//       const list: TList = {
//         listId: editingListId ?? 0,
//         title: valueEditingTitle,
//       };

//       ListsServices.updateList(list).then(() => {
//         setLists((prev: TList[]) => [
//           ...prev.map((e: TList) => {
//             if (e.listId === list.listId) {
//               e.title = list.title;
//             }
//             return e;
//           }),
//         ]);
//         setValueEditingTitle("");
//       });
//     },
//   };

//   useEffect(() => {
//     if (lists.length > 0) {
//       lists.forEach((e: TList) => {
//         taskHandle.handleGetTasks(e.listId!);
//       });
//     }
//   }, [lists]);

//   useEffect(() => {
//     ListsServices.getListsByNoteId(noteSelected?.noteId!).then((e: TList[]) => {
//       setLists(e);
//     });
//   }, [noteSelected]);

//   return (
//     <>
//       <div className="containerNoteSelect__visual__kanban">
//         <div className="containerNoteSelect__visual__kanban__lists">
//           {lists && lists.length > 0
//             ? lists.map((e: TList) => (
//                 <div
//                   key={Math.random()}
//                   className="containerNoteSelect__visual__kanban__lists__list"
//                 >
//                   <div className="containerNoteSelect__visual__kanban__lists__list__title">
//                     <div
//                       className="containerNoteSelect__visual__kanban__lists__list__title__textInput"
//                       onMouseEnter={() =>
//                         e.listId ? setHoverListId(e.listId) : null
//                       }
//                       onMouseLeave={() => setHoverListId(null)}
//                     >
//                       {hoverListId === e.listId ||
//                       editingListId === e.listId ? (
//                         <textarea
//                           onChange={(event) =>
//                             setValueEditingTitle(event.target.value)
//                           }
//                           placeholder={e.title}
//                           onFocus={() =>
//                             e.listId ? setEditingListId(e.listId) : null
//                           }
//                           onBlur={() => {
//                             listHandle.handleUpdateListTitle();
//                             setEditingListId(null);
//                           }}
//                         />
//                       ) : (
//                         e.title
//                       )}
//                     </div>
//                     <ButtonTextAnimate
//                       handleClick={() => taskHandle.handleAddTask(e.listId!)}
//                       config={{
//                         minWidthImg: 0,
//                         maxWidthImg: 15,
//                         minWidthText: 0,
//                         maxWidthText: 58,
//                         speed: 200,
//                       }}
//                       className="containerNoteSelect__visual__kanban__lists__list__title__button"
//                       content={"Crée tâche"}
//                       img={morePng}
//                     />
//                   </div>
//                   <div className="containerNoteSelect__visual__kanban__tasks">
//                     {e.listId && tasks[e.listId]
//                       ? tasks[e.listId]?.map((task) => (
//                           <Task
//                             draggable
//                             key={task.taskId}
//                             task={task}
//                             durationOpen={200}
//                             handleUpdate={(task: TTask) =>
//                               taskHandle.handleUpdateTask(task)
//                             }
//                             handleDelete={() =>
//                               taskHandle.handleDeleteTask(task.taskId!)
//                             }
//                           />
//                         ))
//                       : "Aucune tâche"}
//                   </div>
//                 </div>
//               ))
//             : ""}
//         </div>
//       </div>
//       <div className="containerNoteSelect__visual__kanban__button-container">
//         <ButtonTextAnimate
//           config={{
//             minWidthImg: 0,
//             maxWidthImg: 15,
//             minWidthText: 0,
//             maxWidthText: 100,
//           }}
//           handleClick={listHandle.handleAddList}
//           img={morePng}
//           content={"Crée liste"}
//         />
//       </div>
//     </>
//   );
// };
// export default Kanban;
