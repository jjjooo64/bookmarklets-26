TLDR: 
I have written my stringify function to handle concise method syntax. However the output string will convert from concise to normal syntax.

regarding concise method syntax. Ex:
```
{
    name: "jjjooo",
    f()
    {
        console.log(this.name);
    }
}
```
suppose f is a method. Stringify, as currenty written, will handle f if it is defined using the non-concise syntax. Under most circumstances it will not handle concise syntax, with the only exception being the case where the name of the method is "function" as in :
```
{
    name: "Jeoffrey Spinoza",
    function ()
    {
        console.log(this.name);
    }
}
```
In this case, the resulting stringified version would be:
```
{
    "name": "Jeoffrey Spinoza",
   "function": function ()
    {
        console.log(this.name);
    }
}
```
which is perfectly valid. But if we were to change the name of the method in the original object:
```
{
    name: "Jeoffrey Spinoza",
   function1 ()
    {
        console.log(this.name);
    }
}
```
it would stringify to the following invalid code:
```
{
    "name": "Jeoffrey Spinoza",
   "function1": function1 ()
    {
        console.log(this.name);
    }
}
```
One way to handle this would be to simply paste "function" in front of all the functions that are defined using concise syntax. EG:
```
{
    "name": "Jeoffrey Spinoza",
   "function1": function function1 ()
    {
        console.log(this.name);
    }
}
```
But if we really insisted on trying to stay true to the original syntax, then we would want to find a way to eliminate the keyname. I dont see much point in being so picky. It doesn't really change how it behaves or ones ability to modify the code later. Also the syntax is already somewhat defiled by the fact that all the keys are forced to be enclosed in quotes.

But since I'm already 80% way there, I'll just do it anyway. 

Let O(m) denote: the method definition of method m starts with the word "function"
for all methods m, if O(m), then one of the following is true:
- P(m): m is defined concisely, and the name of the method is "function"
- Q(m): m is defined concisely, and the name of the method starts with "function" (eg. "function1")
- R(m): m is not defined concisely
Also note the following are true:
1.  if P(m)  or Q(m) or R(m) then O(m)
2. stringify handles m properly, as it is currently written, iff either P(m) or R(m)
Also note that one of the following is true for all methods, n:
- O(n)
- !O(n) 
Also note:
- !O(n) => n is defined concisely

So one and only one of the following is true for all methods m:
- P(m): m is defined concisely, and the name of the method is "function"
- Q(m): m is defined concisely, and the name of the method starts with "function" (eg. "function1")
- S(m): m is defined concisely and its name does not start with nor is it "function"
- R(m): m is not defined concisely

really we just need to capture the situations where either Q(m) is true or S(m) is true and handle those special. 
admit:
- if R(m) then it begins with "function" and the code of m will match one of the following:
regex1= /^function\(/
regex2=/^function / 
- if P(m) then it will also match one of the above, so how to differentiate? You can't  really. Even if you consider the key name. consider the following 2 examples:
1.
```
{
    "name": "Jeoffrey Spinoza",
   "function": function ()
    {
        console.log(this.name);
    }
}
```
2.
```
{
    "name": "Jeoffrey Spinoza",
    function ()
    {
        console.log(this.name);
    }
}
```
In both cases the key is "function" and in both cases the function code matches regex 1 or 2. In fact, in both cases, both the function code and the key are identical, we literally have no way of knowing how the user defined it. 

So I say we mission abort and just slap "function " in front of things that don't have it. I.E. we check if the method code matches regex1 or regex2 and if not we slap "function " in front. This makes things simpler than trying to recreate the original syntax, which as I just showed above, is not something we can do reliably. 
==============
Correction: Here is the regex we want to use and some test cases

o=
{
f1:function   (){}
,f2:function a(){} 
,f3:function(){}
,f4:function
(){}
,function (){}
,f6(){}
,f7 (){}
,function8(){}
,function9 (){}
,prefixfunction (){}
};

console.log(/^function[\s,(]/.test(o.f1.toString()))
console.log(/^function[\s,(]/.test(o.f2.toString()))
console.log(/^function[\s,(]/.test(o.f3.toString()))
console.log(/^function[\s,(]/.test(o.f4.toString()))
console.log(/^function[\s,(]/.test(o.function.toString()))
console.log(/^function[\s,(]/.test(o.f6.toString()))
console.log(/^function[\s,(]/.test(o.f7.toString()))
console.log(/^function[\s,(]/.test(o.function8.toString()))
console.log(/^function[\s,(]/.test(o.function9.toString()))
console.log(/^function[\s,(]/.test(o.prefixfunction.toString()))