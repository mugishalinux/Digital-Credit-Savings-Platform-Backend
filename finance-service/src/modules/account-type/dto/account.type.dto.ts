import { IsNotEmpty, IsNumber, IsInt, IsISO8601, Min, Max, MaxLength, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";


export class AccountTypeDto {
    @IsNotEmpty()
    @MaxLength(50)
    @ApiProperty()
    name: string;
    @IsNotEmpty()
    @MaxLength(250)
    @ApiProperty()
    description: string;
    @IsNotEmpty()
    @ApiProperty()
    accountTypeCode: number;
}
