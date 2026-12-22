export type Category = { slug: string; name: string; icon: string; description: string };
export type Vendor = { slug: string; name: string; initials: string; specialty: string; rating: number; campus: string; color: string; bio: string };
export type Product = { id: string; name: string; category: string; price: number; vendor: string; vendorName?: string; rating: number; reviewCount?: number; image: string; condition: string; stock: number; description: string; date: string };
export type Review = { id: string; author: string; rating: number; text: string };
export type Order = { id: string; product: string; total: number; status: string; date: string };
export const categories: Category[] = [
 {slug:"books",name:"Books & notes",icon:"book",description:"Textbooks, notes and study guides"},
 {slug:"electronics",name:"Electronics",icon:"device",description:"Devices and everyday tech"},
 {slug:"stationery",name:"Stationery",icon:"pen",description:"Tools for your study desk"},
 {slug:"hostel",name:"Hostel essentials",icon:"home",description:"Make your room feel like home"},
 {slug:"clothing",name:"Clothing",icon:"shirt",description:"Campus-ready apparel"},
 {slug:"services",name:"Student services",icon:"spark",description:"Skills from your community"}
];
export const vendors: Vendor[] = [
 {slug:"the-study-shelf",name:"The Study Shelf",initials:"SS",specialty:"Books & notes",rating:4.9,campus:"Main campus",color:"#d9e5d7",bio:"Pre-loved textbooks and carefully prepared notes from senior students."},
 {slug:"tech-corner",name:"Tech Corner",initials:"TC",specialty:"Electronics",rating:4.8,campus:"Engineering block",color:"#d9e4ff",bio:"Reliable student tech, tested and ready for your next semester."},
 {slug:"desk-studio",name:"Desk Studio",initials:"DS",specialty:"Stationery",rating:4.9,campus:"Library plaza",color:"#f4ddbd",bio:"Thoughtfully picked stationery and desk accessories for focused study."},
 {slug:"campus-living",name:"Campus Living",initials:"CL",specialty:"Hostel essentials",rating:4.7,campus:"Residence hall",color:"#eadcf1",bio:"Practical finds for a comfortable hostel room."}
];
type Photo = "book"|"laptop"|"headphones"|"notebook"|"lamp"|"bag"|"calculator"|"shirt";
const rows: [string,string,string,number,string,Photo,string,number][] = [
 ["01","Engineering Mathematics","books",1850,"the-study-shelf","book","Like new",8],
 ["02","Wireless Studio Headphones","electronics",4200,"tech-corner","headphones","Excellent",5],
 ["03","Hardcover Study Journal","stationery",680,"desk-studio","notebook","New",12],
 ["04","Adjustable Desk Lamp","hostel",1650,"campus-living","lamp","Like new",4],
 ["05","Ultrabook 14-inch Laptop","electronics",68500,"tech-corner","laptop","Excellent",2],
 ["06","Canvas Campus Backpack","hostel",2350,"campus-living","bag","New",6],
 ["07","Scientific Calculator","electronics",2450,"tech-corner","calculator","Like new",3],
 ["08","Cotton Campus Tee","clothing",950,"campus-living","shirt","New",10],
 ["09","Organic Chemistry Textbook","books",2250,"the-study-shelf","book","Good",4],
 ["10","Lecture Notes Journal","stationery",520,"desk-studio","notebook","New",9],
 ["11","Study Planning Session","services",800,"the-study-shelf","notebook","New",3],
 ["12","Reading Desk Light","hostel",1250,"campus-living","lamp","Good",0]
];
export const products: Product[] = rows.map(([id,name,category,price,vendor,photo,condition,stock],i)=>({
 id,name,category,price,vendor,condition,stock,rating: [4.9,4.8,4.9,4.7][i%4],
 image:"/images/"+photo+".jpg",
 description: name+" selected for university life. Listed by a campus seller, with pickup arranged on campus.",
 date:"2026-12-"+String(18-i).padStart(2,"0")
}));
export const reviews: Review[] = [
 {id:"r1",author:"Ayesha Khan",rating:5,text:"Exactly as described. Pickup on campus was quick and easy."},
 {id:"r2",author:"Hamza Ali",rating:4,text:"Great communication from the seller and a very good find."}
];
export const orders: Order[] = [
 {id:"CM-1042",product:"Engineering Mathematics",total:1850,status:"Ready for pickup",date:"Dec 16, 2026"},
 {id:"CM-1038",product:"Hardcover Study Journal",total:680,status:"Completed",date:"Dec 12, 2026"}
];
export const stats = { purchases:2, saved:3, listings:12, sales:18, revenue:48200, vendors:24 };
export const money = (amount:number)=>"Rs. "+amount.toLocaleString("en-PK");
export const vendorFor = (slug:string)=>vendors.find(v=>v.slug===slug);
