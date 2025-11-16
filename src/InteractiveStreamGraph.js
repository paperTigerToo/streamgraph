import React, { Component } from "react";
import * as d3 from "d3";

class InteractiveStreamGraph extends Component {
    componentDidUpdate(){
    const chartData = this.props.csvData;
    console.log("Rendering chart with data:", chartData);
    // Don't render if data is empty
    if (!chartData || chartData.length === 0) {
        return;
    }
    
    // Define the LLM model names to visualize
    const llmModels = ["GPT-4", "Gemini", "PaLM-2", "Claude", "LLaMA-3.1"];

    // Write the D3.js code to create the interactive streamgraph visualization here
    const tooltip = d3.select("body").append("div").attr("class", "tooltip").style("position", "absolute") // for precise positioning
          .style("background", "black").style("color", "white").style("padding", "18px").style("border-radius", "4px").style("font-size", "12px").style("display", "none");
    const width = 500;
    const height = 500;
    const margin = { top: 20, right: 20, bottom: 25, left: 25 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const keys = Object.keys(chartData[0]).filter(k => k !== "Date");
    const maxsum = d3.sum(keys.map(key => d3.max(chartData , d => +d[key])));
    console.log(maxsum);
    console.log(Object.keys(chartData[0]));
    console.log(chartData[0].Date);
    //const parseDate = d3.timeParse('%Y-%m-%d');
    //chartData.forEach(d => d.Date = parseDate(d.Date));
    console.log(chartData[0].Date);
    console.log(chartData[1].Date);
    console.log(Object.keys(chartData[0]));
    console.log(typeof chartData[0]["GPT-4"]);
    
    var xScale = d3.scaleTime().domain(d3.extent(chartData, d => d.Date)).range([margin.left, chartWidth]);
    //const xmin = xScale(d3.min(chartData,d=>d.Date));
    
    
    const colors = { "GPT-4": "#e41a1c", "Gemini": "#377eb8", "PaLM-2": "#4daf4a", "Claude": "#984ea3", "LLaMA-3.1": "#ff7f00" };
    var stack = d3.stack().keys(llmModels).offset(d3.stackOffsetWiggle);
    var stackedSeries = stack(chartData);
    console.log(stackedSeries[0]);
    
    const minY = d3.min(stackedSeries, series => d3.min(series, d => d[0]));
    const maxY = d3.max(stackedSeries, series => d3.max(series, d => d[1]));
    var yScale = d3.scaleLinear().domain([minY, maxY]).range([chartHeight, 0]);
    var areaGenerator = d3.area().x(d => xScale(d.data.Date)).y0(d => yScale(d[0])).y1(d => yScale(d[1])).curve(d3.curveCardinal);

    const mysvg = d3.select('svg')
    mysvg.selectAll('.main-group').data([null]).join('g').attr('class', 'main-group').attr('transform', `translate(${yScale(0)},${margin.top})`);
    mysvg.selectAll('path.stream').data(stackedSeries).join('path').attr("class","stream").style('fill', d => colors[d.key]).attr('d', d=>areaGenerator(d));
    mysvg.selectAll(".xaxis").data([null]).join("g").attr('class', 'xaxis').attr('transform', `translate(0,${chartHeight+20})`)
          .call(d3.axisBottom(xScale).ticks(chartData.length).tickFormat(d3.timeFormat('%b %d')));
    const legend = mysvg.selectAll(".legend").data(llmModels).join("g").attr("class", "legend").attr("transform", (d, i) => `translate(${margin.left}, ${i * 30  + chartHeight/3})`);
    legend.append("rect").attr("x", chartWidth + 20).attr("width", 20).attr("height", 20).attr("fill", d => colors[d]);
    legend.append("text").attr("x", chartWidth + 45).attr("y", 15).text(d => d).style("font-size", "16px").style("alignment-baseline", "middle");
    d3.selectAll("path.stream")
      .on("mouseover mousemove", (event,d) => {     
        tooltip.style("display", "block")
          .style("left", (event.pageX + 10) + "px")  
          .style("top", (event.pageY - 30) + "px");  
        tooltip.html(""); 
        const values = chartData.map(row => +row[d.key]);
        const dates = chartData.map(row => row.Date);
        const miniWidth = 350;
        const miniHeight = 250;
        const margin = { top: 10, right: 10, bottom: 25, left: 30 };
        const w = miniWidth - margin.left - margin.right;
        const h = miniHeight - margin.top - margin.bottom;
        const miniSvg = tooltip.append("svg")
          .attr("width", miniWidth)
          .attr("height", miniHeight);
        const g = miniSvg.append("g")
          .attr("transform", `translate(${margin.left},${margin.top})`);
        const x = d3.scaleBand()
          .domain(d3.range(values.length))
          .range([0, w])
          .padding(0.1);
        const y = d3.scaleLinear()
          .domain([0, d3.max(values)])
          .range([h, 0]);
        const xAxis = d3.axisBottom(x)
          .tickFormat(i => d3.timeFormat("%b %d")(dates[i]))
          .ticks(4);
        g.selectAll("rect")
          .data(values)
          .join("rect")
          .attr("x", (v, i) => x(i))
          .attr("y", v => y(v))
          .attr("width", x.bandwidth())
          .attr("height", v => h - y(v))
          .attr("fill", colors[d.key]);
        g.append("g")
          .attr("transform", `translate(0,${h})`)
          .call(xAxis)
          .selectAll("text")
          .style("font-size", "8px")
          .style("text-anchor", "end")
          .attr("transform", "rotate(-35)");
        const yAxis = d3.axisLeft(y)
          .ticks(4);
        g.append("g")
          .call(yAxis)
          .selectAll("text")
          .style("font-size", "12px");
      })
    
    .on("mouseout", () => {             
      tooltip.style("display", "none"); 
    });
  }

  render() {
    return (
      <svg style={{ width: 600, height: 500 }} className="svg_parent">
        
      </svg>
    );
  }
}

export default InteractiveStreamGraph;
