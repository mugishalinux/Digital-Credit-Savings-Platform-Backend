import { Injectable } from "@nestjs/common";


@Injectable()
export class HelperService {
    constructor() { }
    generateReferenceNumber(): string {
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(1000 + Math.random() * 9000).toString();
        return `TX-${timestamp}-${random}`;
    }
}
