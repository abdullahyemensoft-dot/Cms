let carName:string ;
let carModel: number;
let carCountryOrigin: string;
let carMake: string;
let carBodyType: string;
let carIsActive: boolean;


let numbers: number[] =[1,2,3,2,4,3,5,345,335];

let names: string[] =[
    "abdullah",
    "Ali",
    "Eyad"
];


let x: string = names[0];
console.log(x);
names[1] = 'abdullah';

names.push("noha");
names.push('nora');
names.push('hoda'   );
names.push('mahmoud');
names.push('amar');
let popedName = names.pop();
names.unshift("eng abdullah esmail");

for(let i =0; i < names.length; i++){
    console.log(names[i]);
}

// for...of
for(const name of names){
    console.log(name);
}


// for each
names.forEach((name, index)=>{
console.log(`${index}: ${name}`);

});



// object
const User ={
    id: 1,
    name:'abdullah',
    age: 13
};
// array of objec
const users =[

    {id: 1, name: 'abdulla'},
    {id: 2,name: 'mohammed'}
];


numbers.push(23);
numbers.map(n=> n*2);

enum Gender{
    Male,
    Female
}

class Person{
    readonly _id: number;
    private _name : string;
    private _phone!: string;

    

    constructor(id: number, name: string, phone: string){
        this._id = id;
        this._name = name;
        this._phone = phone;
    }

    public getId(): number{
        return this._id;
    }

    public getName(): string{
        return this._name;
    }


    public SetName(name: string): void{
        this._name = name;
    }

  

    public SetPhone(phone: string): void{
        this._phone = phone;
    }

}

//Constructor Parameter Properties
//constructor parameter properties
class Users{
    constructor(private name: string, private age: number){

    }
}

class item{
    constructor(
        private productName: string,
        private price: number,
        private description: string,
        private unit: string,
        private category: string
    ){}
}



interface Product{
    id:  number;
    name: string;
    amount: number;
}

class Product{
    constructor(private product: Product){}


    public getId(): number{
        return this.product.id;
    }

    public getName(): string{
        return this.product.name;
    }

    public getPrice(): number{
        return this.product.amount;
    }

}









// Functions 


function IsAdult(age: number): boolean{
    return age> 18;
}

function getAdultStrin(age: number): string{
    if(age > 18)
        return "Adult";
    else
        return "Minor";
}


function IsEquals(a: number, b: number): boolean{
    return a ===b;
}

function getErrorMessage(n: number): string{
    switch(n){
        case 200:
            return "Sucess Ok";
            break;
        case 400:
                return "Bad Request";
                break;
        case 500: 
        return "Server error";
        default:
            return "none ";
    }
}


function getScoreLetter(grade: number): string{
    if(grade >= 90)
        return "A";
    else if(grade >= 80)
        return "B";
    else if(grade >=70)
        return "C";
    else if(grade >=60)
        return "D";
    else 
        return "C";
}

function CalculateHalf(a: number): number{
    return a / 2;
}

function Sum(a: number, b: number, c: number): number{
     return a + b+ c;
}
 
function Average(sum: number, count: number){
    return sum / count;
}

function Max(a: number, b: number): number{
    if(a > b)
        return a;
    else
        return b;
}

function IsPostive(a: number): boolean{
    return a> 0;
}

function IsNegative(a: number): boolean{
    return a<0;
}

function IsBetween(a: number, min: number, max: number): boolean{
    return a >= min && a <= max;
}
 

function IsPass(grade: number): boolean{
    if(grade > 50)
        return true;
    else
        return false;
}


function getFullName(first: string, last: string): string{
    return `${first} ${last}`;
}


function Next(a: number):number{
    return a++;
}

function Previous(a: number): number{
    return --a;
}

function Square(a: number): number{
    return a * a;
}
function Add(a: number, b: number):number{
    return a + b;
}


// custom error class for division by zero
class DivisionByZeroError extends Error{
    constructor(){
        super("Diviion By Zero are not allowed");
        this.name ="DivisionByZero"
    }
}


//custom error can not divide by two
class CantDivideByTwo extends Error{
    constructor(){
        super("Can not divide by 2");
        this.name = "CantDivideByTwo";
    }
}

function DivideByTwo(a: number, b: number): number{
    if(b===2){
        throw new CantDivideByTwo();
    }

    return a /b;
}


try{
    let result = DivideByTwo(32,2);
}
catch(error){
    if(error instanceof CantDivideByTwo){
        console.log(error.message);
        console.log(error.name);
    }
}



class AmountNegativeError extends Error{

    constructor(){
        super("Amount is not allowed to be negative");
        this.name = "AmountNegativeError";
    }
}

function IsAmountNegative(amount: number): boolean{
    if(amount < 0){
        throw new AmountNegativeError();
        return true;
    }
    else{
         return false;
    }

   
    
}

function Subtract(a: number, b: number): number{
    return a - b;
}

function Multiply(a: number, b: number): number{
    return a* b;
}

function Divide(a: number, b: number): number{
if(b===0){
    throw new DivisionByZeroError();
}
return a/b;
}

function Mod(a: number, b: number): number{
    if(b ===0){
        throw new Error("Can not b be zero");
    }
        return -1;
}


 

try{
const result = Divide(10,0);
console.log(result);
}
catch(error){

if(error instanceof DivisionByZeroError){
    console.log(error.message);
}
 
}



let difference = Subtract(23,3);
console.log(difference);




class DataStore<T>{
    private data: T[]=[];

Add(item: T): void{
    this.data.push(item);
}

// in a function calll - spread ope 
//In function calls: spread (expand values)
//In function parameters: rest (collect values)


AddMultiple(items: T[]): void{
    this.data.push(...items);
}
getAll(): T[]{
    return this.data;
}

getById(predicate: (item: T) => boolean): T | undefined {
    return this.data.find(predicate);
}


getAtIndex(index: number): T | undefined{
    return this.data[index];
}


updateAtIndex(index: number,newItem : T): void{
    if(index >=0 && index < this.data.length){
        this.data[index] = newItem;
    }
}

removeAtIndex(index: number): T | undefined{
    if(index >=0 && index < this.data.length){

        const removedItems = this.data.splice(index, 1);

return removedItems[0];
        //return this.data.splice(index,1)[0];
    }

    return undefined;
}

clear(): void{
    this.data =[];
}

length(): number{
    return this.data.length;
}

isEmpty() : boolean{
    return this.data.length ===0;
}

}

function GetFirstElement<T>( arr: T[]):T {
    return arr[0];
}

function LastElement<T>(arr: T[]): T{
   
    return arr[arr.length-1];
}

const FirstNumber  = GetFirstElement<number>([12,1,3,24]);
const firstName = GetFirstElement<string>(["Abdullah","Ali","Mohammed",'Said']);


//callback function
function greet(name: string): void {
    console.log(`Hello ${name}`);
}

function processUser(callback: (name: string) => void): void {
    callback("Abdullah");
}





class DataStores<T> {
    private data: T[] = [];

    // ============ BASIC OPERATIONS ============
    
    Add(item: T): void {
        this.data.push(item);
    }
    
    AddMultiple(items: T[]): void {
        this.data.push(...items);
    }
    
    getAll(): T[] {
        return this.data;
    }
    
    getById(predicate: (item: T) => boolean): T | undefined {
        return this.data.find(predicate);
    }
    
    // Get item at specific index
    getAtIndex(index: number): T | undefined {
        return this.data[index];
    }
    
    // Update item at index
    updateAtIndex(index: number, newItem: T): void {
        if (index >= 0 && index < this.data.length) {
            this.data[index] = newItem;
        }
    }
    s
    // Remove item at index
    removeAtIndex(index: number): T | undefined {
        if (index >= 0 && index < this.data.length) {
            return this.data.splice(index, 1)[0];
        }
        return undefined;
    }
    
    // Clear all data
    clear(): void {
        this.data = [];
    }
    
    // Get length
    length(): number {
        return this.data.length;
    }
    
    // Check if empty
    isEmpty(): boolean {
        return this.data.length === 0;
    }

    // ============ SEARCH & QUERY METHODS ============
    
    // Find all items matching predicate
    filter(predicate: (item: T) => boolean): T[] {
        return this.data.filter(predicate);
    }
    
    // Find index of first matching item
    findIndex(predicate: (item: T) => boolean): number {
        return this.data.findIndex(predicate);
    }
    
    // Find last index of matching item
    findLastIndex(predicate: (item: T) => boolean): number {
        return this.data.findLastIndex(predicate);
    }
    
    // Check if any item matches predicate
    some(predicate: (item: T) => boolean): boolean {
        return this.data.some(predicate);
    }
    
    // Check if all items match predicate
    every(predicate: (item: T) => boolean): boolean {
        return this.data.every(predicate);
    }
    
    // Check if array includes item (uses strict equality)
    includes(item: T): boolean {
        return this.data.includes(item);
    }
    
    // Get index of item (strict equality)
    indexOf(item: T): number {
        return this.data.indexOf(item);
    }
    
    // Get last index of item
    lastIndexOf(item: T): number {
        return this.data.lastIndexOf(item);
    }

    // ============ TRANSFORMATION METHODS ============
    
    // Transform each item to new value
    map<U>(transform: (item: T, index: number) => U): U[] {
        return this.data.map(transform);
    }
    
    // Execute function for each item
    forEach(callback: (item: T, index: number) => void): void {
        this.data.forEach(callback);
    }
    
    // Reduce array to single value
    reduce<U>(reducer: (accumulator: U, current: T, index: number) => U, initialValue: U): U {
        return this.data.reduce(reducer, initialValue);
    }
    
    // Reduce from right
    reduceRight<U>(reducer: (accumulator: U, current: T, index: number) => U, initialValue: U): U {
        return this.data.reduceRight(reducer, initialValue);
    }
    
    // Flat map (map then flatten by one level)
    flatMap<U>(transform: (item: T, index: number) => U[]): U[] {
        return this.data.flatMap(transform);
    }

    // ============ SORTING & ORDERING ============
    
    // Sort in place
    sort(compareFn?: (a: T, b: T) => number): T[] {
        return this.data.sort(compareFn);
    }
    
    // Reverse in place
    reverse(): T[] {
        return this.data.reverse();
    }
    
    // Get copy sorted (doesn't modify original)
    getSorted(compareFn?: (a: T, b: T) => number): T[] {
        return [...this.data].sort(compareFn);
    }
    
    // Get copy reversed (doesn't modify original)
    getReversed(): T[] {
        return [...this.data].reverse();
    }

    // ============ SLICING & CONCATENATION ============
    
    // Get portion of array (shallow copy)
    slice(start?: number, end?: number): T[] {
        return this.data.slice(start, end);
    }
    
    // Add items to end (returns new length)
    push(...items: T[]): number {
        return this.data.push(...items);
    }
    
    // Remove last item
    pop(): T | undefined {
        return this.data.pop();
    }
    
    // Add items to beginning
    unshift(...items: T[]): number {
        return this.data.unshift(...items);
    }
    
    // Remove first item
    shift(): T | undefined {
        return this.data.shift();
    }
    
    // Join array to string
    join(separator?: string): string {
        return this.data.join(separator);
    }
    
    // Concatenate with other arrays
    concat<U>(...items: (U | ConcatArray<U>)[]): (T | U)[] {
        return this.data.concat(...items);
    }

    // ============ AGGREGATION METHODS ============
    
    // Sum of numbers (if T extends number)
    sum(): number | undefined {
        if (this.data.length === 0) return undefined;
        if (typeof this.data[0] === 'number') {
            return this.data.reduce((sum, current) => sum + (current as any), 0);
        }
        return undefined;
    }
    
    // Average of numbers
    average(): number | undefined {
        const sum = this.sum();
        return sum !== undefined ? sum / this.data.length : undefined;
    }
    
    // Get min value
    min(): T | undefined {
        if (this.data.length === 0) return undefined;
        if (typeof this.data[0] === 'number') {
            return this.data.reduce((min, current) => (current as any) < (min as any) ? current : min);
        }
        return this.data[0];
    }
    
    // Get max value
    max(): T | undefined {
        if (this.data.length === 0) return undefined;
        if (typeof this.data[0] === 'number') {
            return this.data.reduce((max, current) => (current as any) > (max as any) ? current : max);
        }
        return this.data[0];
    }

    // ============ ADVANCED OPERATIONS ============
    
    // Group items by a key
    groupBy<K extends string | number | symbol>(keyGetter: (item: T) => K): Record<K, T[]> {
        const result = {} as Record<K, T[]>;
        this.data.forEach(item => {
            const key = keyGetter(item);
            if (!result[key]) {
                result[key] = [];
            }
            result[key].push(item);
        });
        return result;
    }
    
    // Unique items (removes duplicates)
    unique(compareFn?: (a: T, b: T) => boolean): T[] {
        if (!compareFn) {
            return [...new Set(this.data)];
        }
        
        const uniqueItems: T[] = [];
        this.data.forEach(item => {
            if (!uniqueItems.some(existing => compareFn(existing, item))) {
                uniqueItems.push(item);
            }
        });
        return uniqueItems;
    }
    
    // Chunk array into smaller arrays
    chunk(size: number): T[][] {
        const chunks: T[][] = [];
        for (let i = 0; i < this.data.length; i += size) {
            chunks.push(this.data.slice(i, i + size));
        }
        return chunks;
    }
    
    // Shuffle array (Fisher-Yates)
    shuffle(): T[] {
        const array = [...this.data];
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    // Take first n items
    take(n: number): T[] {
        return this.data.slice(0, n);
    }
    
    // Skip first n items
    skip(n: number): T[] {
        return this.data.slice(n);
    }
    
    // Get random item
    random(): T | undefined {
        if (this.data.length === 0) return undefined;
        const randomIndex = Math.floor(Math.random() * this.data.length);
        return this.data[randomIndex];
    }
}

// ============ USAGE EXAMPLES ============

// Example 1: Working with Products (your existing Product interface)
interface Product {
    id: number;
    name: string;
    amount: number;
    category?: string;
}

const productStore = new DataStore<Product>();

// Add products
productStore.Add({ id: 1, name: "Laptop", amount: 999, category: "Electronics" });
productStore.Add({ id: 2, name: "Mouse", amount: 25, category: "Electronics" });
productStore.Add({ id: 3, name: "Keyboard", amount: 75, category: "Electronics" });
productStore.Add({ id: 4, name: "Desk", amount: 199, category: "Furniture" });
productStore.Add({ id: 5, name: "Chair", amount: 149, category: "Furniture" });

// FILTER - Get all electronics
const electronics = productStore.filter(p => p.category === "Electronics");
console.log(electronics); // Laptop, Mouse, Keyboard

// MAP - Get all product names
const productNames = productStore.map(p => p.name);
console.log(productNames); // ["Laptop", "Mouse", "Keyboard", "Desk", "Chair"]

// REDUCE - Calculate total value
const totalValue = productStore.reduce((sum, product) => sum + product.amount, 0);
console.log(`Total inventory value: $${totalValue}`);

// SOME - Check if any product is over $500
const hasExpensiveItem = productStore.some(p => p.amount > 500);
console.log(hasExpensiveItem); // true (Laptop)

// EVERY - Check if all products are in stock
const allInStock = productStore.every(p => p.amount > 0);
console.log(allInStock); // true

// GROUP BY - Group products by category
const byCategory = productStore.groupBy(p => p.category || "Uncategorized");
console.log(byCategory);
/* {
    Electronics: [Laptop, Mouse, Keyboard],
    Furniture: [Desk, Chair]
} */

// SORT - Sort by price
const sortedByPrice = productStore.getSorted((a, b) => a.amount - b.amount);
console.log(sortedByPrice); // Mouse(25), Keyboard(75), Desk(149), Chair(199), Laptop(999)

// CHUNK - Process in batches
const batches = productStore.chunk(2);
console.log(batches); // [[Laptop, Mouse], [Keyboard, Desk], [Chair]]

// UNIQUE - Get unique categories
const categories = productStore.map(p => p.category || "Uncategorized").unique();
console.log(categories); // ["Electronics", "Furniture"]

// Example 2: Working with Numbers
const numberStore = new DataStore<number>();
numberStore.AddMultiple([5, 2, 8, 1, 9, 3, 7, 4, 6]);

const evenNumbers = numberStore.filter(n => n % 2 === 0);
console.log(evenNumbers); // [2, 8, 4, 6]

const sumOfNumbers = numberStore.reduce((sum, num) => sum + num, 0);
console.log(sumOfNumbers); // 45

const average = numberStore.average();
console.log(average); // 5

const sorted = numberStore.getSorted((a, b) => a - b);
console.log(sorted); // [1, 2, 3, 4, 5, 6, 7, 8, 9]

const doubled = numberStore.map(n => n * 2);
console.log(doubled); // [10, 4, 16, 2, 18, 6, 14, 8, 12]

// Example 3: Working with Users
interface User {
    id: number;
    name: string;
    age: number;
    active: boolean;
}

const userStore = new DataStore<User>();
userStore.Add({ id: 1, name: "Abdullah", age: 13, active: true });
userStore.Add({ id: 2, name: "Ali", age: 25, active: true });
userStore.Add({ id: 3, name: "Mohammed", age: 30, active: false });
userStore.Add({ id: 4, name: "Fatima", age: 22, active: true });

// Get active users
const activeUsers = userStore.filter(u => u.active);
console.log(activeUsers); // Abdullah, Ali, Fatima

// Get user names of adults
const adultNames = userStore
    .filter(u => u.age >= 18)
    .map(u => u.name);
console.log(adultNames); // ["Ali", "Mohammed", "Fatima"]

// Check if any minors are active
const hasActiveMinor = userStore.some(u => u.age < 18 && u.active);
console.log(hasActiveMinor); // true (Abdullah is 13 and active)

// Complex reduce - group by age range
const ageGroups = userStore.reduce((groups, user) => {
    const ageRange = user.age < 18 ? "Minor" : user.age < 30 ? "Young Adult" : "Adult";
    if (!groups[ageRange]) groups[ageRange] = [];
    groups[ageRange].push(user.name);
    return groups;
}, {} as Record<string, string[]>);

console.log(ageGroups);
// { Minor: ["Abdullah"], Young Adult: ["Ali", "Fatima"], Adult: ["Mohammed"] }

// Example 4: Chaining Methods Together
const result = productStore
    .filter(p => p.amount > 50)           // Get products > $50
    .map(p => p.name)                      // Get just names
    .slice(0, 2)                           // First 2 products
    .join(", ");                           // Join as string

console.log(`Top expensive products: ${result}`); // Top expensive products: Laptop, Keyboard

// Example 5: Advanced Operations
const randomProduct = productStore.random();
console.log("Random product:", randomProduct);

const shuffled = productStore.shuffle();
console.log("Shuffled products:", shuffled);

const firstTwo = productStore.take(2);
console.log("First two products:", firstTwo);

const withoutFirst = productStore.skip(2);
console.log("Products after skipping first two:", withoutFirst);

const chunks = productStore.chunk(3);
console.log("In batches of 3:", chunks);