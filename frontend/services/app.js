import {
  getTracks,
  getTrackSteps,
  getUserProgress,
  updateUserStepProgress,
  createUser,
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  applyToProject,
  getProjectApplications,
  getUserApplications,
  updateApplicationStatus,
} from "./apiService.js";

const BASE_API_URL = "http://localhost:5000/api";

const apiHooks = {
  getTracks,              //done
  getTrackSteps,          // done
  getUserProgress,        // done
  updateUserStepProgress, //done
  createUser,     // done
  getProjects,   //done
  createProject, //done 
  updateProject, //done
  deleteProject,  // done
  applyToProject, // done
  getProjectApplications,  // done
  getUserApplications,      // done
  updateApplicationStatus,  // done
};

// Forms
const createUserForm = document.getElementById("form-create-user");
const createProjectForm = document.getElementById("form-create-project");
const editProjectForm = document.getElementById("form-edit-project");
const applyProjectForm = document.getElementById("form-apply-project");
const applicationDecisionForm = document.getElementById("form-application-decision");
const updateProgressForm = document.getElementById("form-update-progress");
const deleteProjectBtn = document.getElementById("optimistic-delete-btn");

// CHANGED: the IDs now match test.html حاجه ملهاش لزمه تستحق الايك

const tracksContainer = document.getElementById("tracks-content");
const projectsContainer = document.getElementById("projects-content");
const applicationsContainer = document.getElementById("applications-content");
const userProgressContainer = document.getElementById("progress-content");
const  tracksStep=document.getElementById("TrackSteps");
const userapplication=document.getElementById("UserApplications")

createUserForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fullNameInput = createUserForm.querySelector('input[name="full_name"]');
  const emailInput = createUserForm.querySelector('input[name="email"]');
  const roleInput = createUserForm.querySelector('input[name="role"]');

  const full_name = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const role = roleInput.value.trim().toLowerCase();

  let hasError = false;

  if (full_name.length < 5) {
    fullNameInput.value = "";
    fullNameInput.placeholder = "invalid name (min 5 chars)";
    hasError = true;
  }
  if (!email.includes("@") || !email.includes(".")) {
    emailInput.value = "";
    emailInput.placeholder = "invalid email";
    hasError = true;
  }
  if (role !== "creator" && role !== "explorer") {
    roleInput.value = "";
    roleInput.placeholder = "invalid role (creator | explorer)";
    hasError = true;
  }

  if (hasError) return;

  try {
    await createUser({ full_name, email, role });
    createUserForm.reset();
  } catch (err) {
    console.error(err.message);
  }
});
createProjectForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const creatorIdInput = createProjectForm.querySelector('input[name="creator_id"]');
  const titleInput = createProjectForm.querySelector('input[name="title"]');
  const statusInput = createProjectForm.querySelector('input[name="status"]');

  let hasError = false;

  const titleValue = titleInput.value.trim();
  const statusValue = statusInput.value.trim().toLowerCase();
  const creatorIdValue = Number(creatorIdInput.value);

  if (titleValue.length < 5) {
    titleInput.value = "";
    titleInput.placeholder = "invalid title";
    hasError = true;
  }
 if(creatorIdInput<=0){
   creatorIdInput.value = "";
    creatorIdInput.placeholder = "invalid creatorIdInput";
    hasError = true;
 }
  
  if (!["open", "closed", ""].includes(statusValue)) {
    statusInput.value = "";
    statusInput.placeholder = "invalid status";
    hasError = true;
  }

  if (hasError) {
    return;
  }

  try {
    const data = await createProject({
      creator_id: creatorIdValue,
      title: titleValue,
      status: statusValue || undefined,
    });
    console.log(data);
    createProjectForm.reset(); 
  } catch (error) {
    console.log(error);
  }
});
editProjectForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = editProjectForm.querySelector('input[name="title"]');
  const projectid = editProjectForm.querySelector('input[name="project_id"]');
  const status = editProjectForm.querySelector('input[name="status"]');

  const titleValue = title.value.trim();
  const statusValue = status.value.trim().toLowerCase();

  let hasError = false;

  if (statusValue !== "open" && statusValue !== "closed" && statusValue !== "") {
    hasError = true;
    status.value = "";
    status.placeholder = "invalid status";
  }
  
  if (titleValue !== "" && titleValue.length < 5) {
    hasError = true;
    title.value = "";
    title.placeholder = "invalid title";
  }
 
  if (titleValue === "" && statusValue === "") {
    hasError = true;
    title.placeholder = "write a title or a status";
  }
  if (hasError) {
    return;
  }

  const updates = {};
  if (titleValue !== "") updates.title = titleValue;
  if (statusValue !== "") updates.status = statusValue;

  try {
    const data = await updateProject(Number(projectid.value), updates);
    console.log(data);
    editProjectForm.reset();
  } catch (error) {
    console.log(error);
  }
});
updateProgressForm.addEventListener("submit",async (e)=>{
  e.preventDefault();
  const userid=updateProgressForm.querySelector('input[name="user_id"]');
  const step_id=updateProgressForm.querySelector('input[name="step_id"]');
  const status=updateProgressForm.querySelector('input[name="status"]');
 
  status.placeholder="not_started | in_progress | completed";

  let haserror=false;
  const statusValue=status.value.trim().toLowerCase();
  if(!["not_started", "in_progress", "completed"].includes(statusValue)){
    haserror=true;
    status.value="";
    status.placeholder="invalid status";
  }
  if(haserror){ return}
  try{
    
    const data= await updateUserStepProgress(Number(userid.value), Number(step_id.value), statusValue);
    console.log(data);
    updateProgressForm.reset(); 
  }
  catch(error){
    console.log(error);
  }
});
applyProjectForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const projectInput = applyProjectForm.querySelector('input[name="project_id"]');
  const applicantInput = applyProjectForm.querySelector('input[name="applicant_id"]');

  const projectId = Number(projectInput.value);
  const applicantId = Number(applicantInput.value);

  if (!Number.isInteger(projectId) || projectId <= 0 || !Number.isInteger(applicantId) || applicantId <= 0) {
    console.error("Invalid project_id or applicant_id");
    return;
  }

  try {
    const data = await applyToProject(projectId, applicantId);
    console.log(data);
    applyProjectForm.reset();
  } catch (error) {
    console.error(error);
  }
});
applicationDecisionForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const applicationInput = applicationDecisionForm.querySelector('input[name="application_id"]');
  const applicationId = Number(applicationInput.value);

  const submitter = e.submitter;
  // CHANGED: in test.html it is data-decision, not data-status
  const decision = (submitter?.dataset.decision || submitter?.value || "").toLowerCase();

  if (!Number.isInteger(applicationId) || applicationId <= 0) {
    console.error("Invalid application_id");
    return;
  }

  if (!["accepted", "rejected"].includes(decision)) {
    console.error("Invalid decision status");
    return;
  }

  try {
    const data = await updateApplicationStatus(applicationId, decision);
    console.log(data);
    applicationDecisionForm.reset();
  } catch (error) {
    console.error(error);
  }
});
deleteProjectBtn.addEventListener("click",async (e)=>{
   const project_id=document.getElementById("delete-project-id");
   const projectid= Number(project_id.value);
   if(projectid<=0 || Number.isInteger(projectid)){
    console.error("invalid id project");
    return ;
   }
   try{
    const data= await deleteProject(projectid);
    console.log(data);
    project_id.value=''; 
   }
   catch(error){
    console.log(error);
   }
});

document.getElementById("load-tracks-btn").addEventListener("click",async (e)=>{
  try{
   const data= await getTracks();
   console.log(data);
  }
  catch(error){
    console.log(error);
  }
});
document.getElementById("reload-projects-btn").addEventListener("click",async (e)=>{
  try{
   const data= await getProjects();
   console.log(data);
  }
  catch(error){
    console.log(error);
  }
});
document.getElementById("load-applications-btn").addEventListener("click",async (e)=>{
  const project_id=document.getElementById("applications-project-id");
  const projectid=Number(project_id.value); 
  if(projectid <=0){
    console.log("invalid projectid");
    return; 
  }
  try{
  const data= await getProjectApplications(projectid);
  console.log(data);
  project_id.value=''; // CHANGED
  }
  catch(error){
    console.log(error)
  }
});
document.getElementById("load-progress-btn").addEventListener("click",async (e)=>{
  const user_id=document.getElementById("progress-user-id");
  const userid=Number(user_id.value); // CHANGED
  if(userid <=0){
    console.error("invalid id");
    return; 
  }
  try{
  const data=  await getUserProgress(userid);
  console.log(data);
  user_id.value=''; // CHANGED
  }
  catch(error){
    console.log(error);
  }
});
document.getElementById("load-track-steps-btn").addEventListener("click", async (e)=>{ 
  const track_id=document.getElementById("track-steps-track-id");
  const trackid=Number(track_id.value);
  if(trackid <=0){
    console.error("invalid track id");
    return;
  }
  try{
   const data = await getTrackSteps(trackid);
   console.log(data);
   track_id.value=""; 
  }
  catch(error){
    console.log(error);
  }
});
document.getElementById("load-user-applications-btn").addEventListener("click", async (e)=>{
  const user_id=document.getElementById("user-applications-user-id");
  const userid=Number(user_id.value);
  if(userid <=0){
    console.error("invalid user id");
    return;
  }
  try{
   const data = await getUserApplications(userid);
   console.log(data);
   user_id.value="";
  }
  catch(error){
    console.log(error);
  }
});