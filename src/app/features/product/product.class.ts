import {Product} from './product.model';


export class ProductItem{

    constructor(private product: Product){}


    get getId(): number{
        return this.product.id;
    }

    get getName(): string{
        return this.product.name;
    }


    get getAmount(): number{
        return this.product.amount;
    }


    getFormatedPrice(): string{
        return `$${this.product.amount}`;
    }


    IsExpensive(): boolean{
        return this.product.amount > 1000;
    }

}