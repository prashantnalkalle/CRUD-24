const cl =console.log;
const inputform = document.getElementById('inputform')
const Addpost = document.getElementById('Addpost')
const title = document.getElementById('title')
const userId = document.getElementById('userId')
const body = document.getElementById('body')
const Updatepost = document.getElementById('Updatepost')
const spinner = document.getElementById('spinner')



let base_url =`https://crud-b-21-default-rtdb.asia-southeast1.firebasedatabase.app/`

let postArr =[]

function tooltip(){
    $(function () {
        $('[data-toggle="tooltip"]').tooltip()
    })
}

function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 2000
    })
}

function makeApiCall(method,api_url,body=null,successcb,errorcb){
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open(method,api_url)
    xhr.send(body?JSON.stringify(body):null)
    xhr.onload = function (){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)
            if(method == 'GET'){
                successcb(res)
            }else if(method =='POST'){
                successcb(body,res)
            }else if(method == 'PUT' || method =='PATCH'){
                successcb(res)
            }else{
                successcb()
            }
        }else{
            errorcb(xhr.response,'error')
        }
        spinner.classList.add('d-none')

    }
}

function fetchposts(){
    let post_url = `${base_url}/posts.json`

    makeApiCall('GET',post_url,null,createCards,snackbar)

}
fetchposts()

function createCards(res){
    for (const key in res) {
        postArr.unshift({...res[key],id:key})
    }
    let result =``
    postArr.forEach(ele =>{
        result +=`<div class="col-md-4 my-4" id=${ele.id}>
					<div class="card postcard h-100">
						<div class="card-header" data-toggle="tooltip" data-placement="top" title="${ele.title}"><h2>${ele.title}</h2></div>
						<div class="card-body">
                            <h3>UserId : ${ele.userId}</h3>
							<p class="font-italic">${ele.body}</p>

						</div>
						<div class="card-footer d-flex justify-content-between">
							<i role='button' class="fa-solid fa-pen-to-square fa-2x text-success" onclick="Onedit('${ele.id}')"></i>
							<i role='button' class="fa-solid fa-trash fa-2x text-danger" onclick="OnRemove('${ele.id}')"></i>
						</div>
					</div>
				</div>`
    })

    const cardContainer =document.getElementById('cardContainer')

    cardContainer.innerHTML = result
    tooltip()

}

function onsubmithandl(ele){
    ele.preventDefault()

    let newPost ={
        title : title.value,
        userId : userId.value,
        body : body.value
    }
    postArr.unshift(newPost)

    let post_url =`${base_url}/posts.json`

    makeApiCall('POST',post_url,newPost,addonUI,snackbar)
}

function addonUI(body,res){
    body.id = res.name
    let div = document.createElement('div')
    div.className = `col-md-4 my-4`
    div.id = res.name
    div.innerHTML =`<div class="card postcard h-100">
						<div class="card-header font-weight-bold" data-toggle="tooltip" data-placement="top" title="${body.title}"><h2>${body.title}</h2></div>
						<div class="card-body">
                            <h3>UserId : ${body.userId}</h3>
							<p class="font-italic">${body.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<i role='button' class="fa-solid fa-pen-to-square fa-2x text-success" onclick="Onedit('${body.id}')"></i>
							<i role='button' class="fa-solid fa-trash fa-2x text-danger" onclick="OnRemove('${body.id}')"></i>
						</div>
					</div>`

    const cardContainer = document.getElementById('cardContainer')
    cardContainer.prepend(div)
    inputform.reset()
    snackbar(`The New Post with id ${res.name} is Added Successfully!!!`,'success')
    tooltip()
    let putUrl = `${base_url}/posts/${res.name}.json`
    makeApiCall('PUT',putUrl,body,nullfun,snackbar)
}
function nullfun(){

}

function Onedit(id){
    let editId = id
    localStorage.setItem('EditId',editId)

    let editURL = `${base_url}/posts/${editId}.json`

    makeApiCall('GET',editURL,null,patchdata,snackbar)

}

function patchdata(res){
    title.value = res.title
    body.value = res.body
    userId.value = res.userId

    Addpost.classList.add('d-none')
    Updatepost.classList.remove('d-none') 

    inputform.scrollIntoView({
        behavior :'smooth',
        block : 'start' 
    })
}
function onupdatehandl(){
    let updateId = localStorage.getItem('EditId')
    let updateURl =`${base_url}/posts/${updateId}.json`
    let updateObj ={
        title : title.value,
        userId : userId.value,
        body : body.value,
        id : updateId
    }

    makeApiCall('PUT',updateURl,updateObj,updateOnUI,snackbar)
}
function updateOnUI(updateObj){
    let updateId = localStorage.getItem('EditId')

    let div = document.getElementById(updateId)
    div.innerHTML =`<div class="card postcard h-100">
						<div class="card-header" data-toggle="tooltip" data-placement="top" title="${updateObj.title}"><h2>${updateObj.title}</h2></div>
						<div class="card-body">
                            <h3>UserId : ${updateObj.userId}</h3>
							<p class="font-italic">${updateObj.body}</p>

						</div>
						<div class="card-footer d-flex justify-content-between">
							<i role='button' class="fa-solid fa-pen-to-square fa-2x text-success" onclick="Onedit('${updateObj.id}')"></i>
							<i role='button' class="fa-solid fa-trash fa-2x text-danger" onclick="OnRemove('${updateObj.id}')"></i>
						</div>
					</div>`
    
    inputform.reset()
    Addpost.classList.remove('d-none')
    Updatepost.classList.add('d-none') 
    snackbar(`The Post with id ${updateId} is Updated Successfully!!!`,'success')
    tooltip()
     div.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });

    div.classList.add('highlight');

    setTimeout(() => {
        div.classList.remove('highlight');
    }, 4000);

}

function OnRemove(id){
    let removeID = id;
    localStorage.setItem('RemoveId',removeID)

    Swal.fire({
    title: `Are You Sure You Want To Remove Post with Id ${removeID}?`,
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            let removeURl = `${base_url}/posts/${removeID}.json`
    
            makeApiCall('DELETE',removeURl,null,removeFromUI,snackbar)
        }
    });  
}
function removeFromUI(){
    let removeID = localStorage.getItem('RemoveId')
    document.getElementById(removeID).remove()
    snackbar(`The Post with id ${removeID} is Removed Successfully!!!`,'success')
}




inputform.addEventListener('submit',onsubmithandl)
Updatepost.addEventListener('click',onupdatehandl)