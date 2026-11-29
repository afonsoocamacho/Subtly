/** One in-flight optimistic mutation per instance. Use for reversible, low-risk actions.
 * read/write operate on your UI state; request must reject on server failure.
 * Treat snapshots as immutable. Do not use for payments or ticket admission. */
export function optimistic({read,write,request,onError}){
    let busy=false;
    return {get busy(){return busy;},async run(next){if(busy)return {status:'busy'};busy=true;let previous,applied=false;try{previous=read();write(next);applied=true;const result=await request(next);return {status:'success',result};}catch(error){if(applied)write(previous);onError?.(error);return {status:'error',error};}finally{busy=false;}}};
}
