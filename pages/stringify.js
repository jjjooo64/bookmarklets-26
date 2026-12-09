/*
forked from https://gist.github.com/cowboy/3749767 
Modifications from original:
-does not take a prop parameter.
-takes a placeholder parameter.
-handles concise method syntax
-handles fat arrow methods
 like JSON.stringify but handles functions and undefined values. 
Function just returns the javascript representation of the object as a string. That means the string can be interpretted directly as javascript code to recreate the object without any additional parsing required.
Takes a placeholder parameter. Function returns without error if and only if user chooses a valid placeholder for the second parameter.  A placeholder is valid if only if  the following:
- 1. it is a string of characters consisting of only alphanumerics and/or underscores
AND
- 2. for all of the object's keys, k,  JSON.stringify(k)  does not contain  JSON.stringify(placeholder),
TIP: condition 2 is satisfied if the following is true:
- for all the objects's keys, k: k does not contain placeholder
TIP: if no second parameter is explicity provided, then the default is "______PLACEHOLDER______"
*/
function stringify(obj, placeholder = "______PLACEHOLDER______", whitespace=2) 
{
	if(typeof placeholder !== "string" || !/^\w+$/.test(placeholder))
		throw(new Error("placeholder supplied to stringify is not valid. Placeholders can consist of alphanumerics and/or underscores only.\nplaceholder: "+ placeholder));
	var searchValue = '"'+placeholder+'"';
	var fns = [];
	var json = JSON.stringify
	(
		obj
		,function(key, value) 
		{
		  var s = JSON.stringify(key);
		  if (s.search(searchValue)>=0)
			throw(new Error("stringification aborted because the placeholder supplied to stringify was found to conflict with a key of the supplied object!\nkey:                        "+ key +"\nJSON.stringify(key):         "+ s +"\nplaceholder:                 "+ placeholder + "\nJSON.stringify(placeholder): " + searchValue));
		  if (typeof value === 'function') 
		  {
        var fstr = value.toString();
        if (
          /^[^{]+?=>/.test(fstr) /*it is a fat arrow function*/
          || /^function[\s,(]/.test(fstr) /*it is defined using "function" keyword or the name of the function is "function"*/
        ) 
				fns.push(fstr);
			  else
				  fns.push("function "+fstr);
			  return placeholder;
		  }
		  if (value===undefined)
		  {
			    fns.push(value);
			    return placeholder;
		  }
		 if(typeof value === "string")
		 {
		    fns.push(JSON.stringify(value));
			  return placeholder;
		 }
		 return value;
		}
		,whitespace
	);
    json = 
		json.replace
		(
			new RegExp(searchValue, 'g') 
			,function(_) 
			{
			  return fns.shift();
			}
		);
  return json;
}